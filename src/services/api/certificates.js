import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId, makeCode } from '@/lib/id';
import { enrichCertificate } from './enrich';
import { pushNotification } from './notifications';
import { logActivity } from './activityLogs';

export const certificatesApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('certificates').map(enrichCertificate);
    return applyQuery(rows, {
      ...params,
      searchFields: ['code', 'eventTitle', 'volunteerName', 'ngoName'],
      filters: { volunteerId: params.volunteerId, ngoId: params.ngoId, status: params.status },
      sort: params.sort ?? { field: 'issuedAt', dir: 'desc' },
    });
  }),

  get: fakeApi((certificateId) => {
    const certificate = db.byId('certificates', certificateId);
    if (!certificate) throw new ApiError('Certificate not found', 404);
    return enrichCertificate(certificate);
  }),

  issue: fakeApi(({ eventId, volunteerId, hours }) => {
    const event = db.byId('events', eventId);
    const volunteer = db.byId('volunteers', volunteerId);
    if (!event || !volunteer) throw new ApiError('Event or volunteer not found', 404);
    if (db.all('certificates').some((c) => c.eventId === eventId && c.volunteerId === volunteerId)) {
      throw new ApiError('A certificate was already issued for this event.', 409);
    }
    const certificate = db.insert('certificates', {
      id: makeId('cert'),
      code: makeCode(),
      volunteerId,
      eventId,
      ngoId: event.ngoId,
      hours: hours ?? event.hoursAwarded,
      status: 'valid',
      issuedAt: new Date().toISOString(),
      verifyCount: 0,
    });
    pushNotification(
      volunteer.userId ? db.byId('users', volunteer.userId)?.id : null,
      'certificate',
      'Certificate issued',
      `Your certificate for “${event.title}” is ready to download.`,
      { type: 'certificate', id: certificate.id }
    );
    logActivity(event.ngoId, 'certificate.issued', `issued a certificate for “${event.title}”`);
    return enrichCertificate(certificate);
  }),

  revoke: fakeApi((certificateId) => {
    const certificate = db.update('certificates', certificateId, { status: 'revoked' });
    if (!certificate) throw new ApiError('Certificate not found', 404);
    return enrichCertificate(certificate);
  }),

  restore: fakeApi((certificateId) => {
    const certificate = db.update('certificates', certificateId, { status: 'valid' });
    if (!certificate) throw new ApiError('Certificate not found', 404);
    return enrichCertificate(certificate);
  }),

  /** Public verification by human-readable code — the trust feature. */
  verifyByCode: fakeApi((code) => {
    const certificate = db
      .all('certificates')
      .find((c) => c.code.toLowerCase() === String(code).trim().toLowerCase());
    if (!certificate) return { found: false };
    db.update('certificates', certificate.id, { verifyCount: certificate.verifyCount + 1 });
    return { found: true, certificate: enrichCertificate(certificate) };
  }, { latency: [400, 900] }),
};

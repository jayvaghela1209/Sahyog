import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { pushNotification } from './notifications';
import { logActivity } from './activityLogs';

export const ngosApi = {
  list: fakeApi((params = {}) => {
    let rows = db.all('ngos');
    if (params.cause) rows = rows.filter((n) => n.causes.includes(params.cause));
    if (params.verified) rows = rows.filter((n) => n.verification.status === 'verified');
    if (params.verificationStatus && params.verificationStatus !== 'all') {
      rows = rows.filter((n) => n.verification.status === params.verificationStatus);
    }
    return applyQuery(rows, {
      ...params,
      searchFields: ['name', 'city'],
      filters: { city: params.city },
      sort: params.sort ?? { field: 'rating', dir: 'desc' },
    });
  }),

  get: fakeApi((ngoId) => {
    const ngo = db.byId('ngos', ngoId);
    if (!ngo) throw new ApiError('NGO not found', 404);
    return ngo;
  }),

  update: fakeApi((ngoId, patch) => {
    const ngo = db.update('ngos', ngoId, patch);
    if (!ngo) throw new ApiError('NGO not found', 404);
    return ngo;
  }),

  submitVerification: fakeApi((ngoId, docs) => {
    const ngo = db.byId('ngos', ngoId);
    if (!ngo) throw new ApiError('NGO not found', 404);
    db.update('ngos', ngoId, {
      verification: {
        ...ngo.verification,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        reviewedAt: null,
        note: null,
        docs,
      },
    });
    logActivity(ngoId, 'ngo.verification.submitted', `${ngo.name} submitted verification documents`);
    return db.byId('ngos', ngoId);
  }),

  reviewVerification: fakeApi((ngoId, status, note, adminUserId) => {
    const ngo = db.byId('ngos', ngoId);
    if (!ngo) throw new ApiError('NGO not found', 404);
    db.update('ngos', ngoId, {
      verification: { ...ngo.verification, status, reviewedAt: new Date().toISOString(), note: note ?? null },
    });
    pushNotification(
      ngo.userId,
      'verification',
      status === 'verified' ? 'Verification approved' : 'Verification update',
      status === 'verified'
        ? 'Congratulations — your organisation is now verified on Sahayog.'
        : `Your verification was ${status}. ${note ?? ''}`,
      { type: 'ngo', id: ngoId }
    );
    logActivity(adminUserId, `ngo.${status}`, `${status} verification for ${ngo.name}`);
    return db.byId('ngos', ngoId);
  }),

  stats: fakeApi((ngoId) => {
    const events = db.where('events', (e) => e.ngoId === ngoId);
    const eventIds = new Set(events.map((e) => e.id));
    const applications = db.where('applications', (a) => eventIds.has(a.eventId));
    const pending = applications.filter((a) => a.status === 'pending');
    const hours = db
      .where('attendance', (a) => eventIds.has(a.eventId))
      .reduce((sum, a) => sum + a.hours, 0);
    const donations = db
      .where('donations', (d) => d.ngoId === ngoId && d.status === 'completed')
      .reduce((sum, d) => sum + d.amount, 0);
    const ngo = db.byId('ngos', ngoId);
    return {
      eventsHosted: events.length,
      openEvents: events.filter((e) => e.status === 'open').length,
      totalApplications: applications.length,
      pendingApplications: pending.length,
      volunteersEngaged: ngo?.volunteersCount ?? 0,
      volunteerHours: hours,
      donationsReceived: donations,
      rating: ngo?.rating ?? 0,
      reviewCount: ngo?.reviewCount ?? 0,
    };
  }, { latency: [200, 450] }),

  remove: fakeApi((ngoId) => ({ ok: db.remove('ngos', ngoId) })),
};

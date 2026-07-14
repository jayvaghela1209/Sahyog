import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { enrichApplication } from './enrich';
import { pushNotification } from './notifications';
import { logActivity } from './activityLogs';

function decideOne(applicationId, status, decidedByProfileId) {
  const application = db.update('applications', applicationId, {
    status,
    decidedAt: new Date().toISOString(),
  });
  if (!application) throw new ApiError('Application not found', 404);

  const event = db.byId('events', application.eventId);
  const volunteer = db.byId('volunteers', application.volunteerId);
  const volunteerUser = db.byId('users', volunteer?.userId);

  if (['accepted', 'shortlisted', 'rejected'].includes(status)) {
    const titles = {
      accepted: 'Application accepted',
      shortlisted: 'You have been shortlisted',
      rejected: 'Application update',
    };
    const bodies = {
      accepted: `You're confirmed for “${event?.title}”. See the event page for details.`,
      shortlisted: `You've been shortlisted for “${event?.title}”. The NGO will confirm soon.`,
      rejected: `Your application for “${event?.title}” was not selected this time.`,
    };
    pushNotification(volunteerUser?.id, 'application', titles[status], bodies[status], {
      type: 'event',
      id: application.eventId,
    });
  }
  if (status === 'accepted' && event) {
    db.update('events', event.id, { acceptedCount: event.acceptedCount + 1 });
  }
  logActivity(decidedByProfileId ?? event?.ngoId, `application.${status}`, `${status} application for “${event?.title}”`);
  return enrichApplication(application);
}

export const applicationsApi = {
  list: fakeApi((params = {}) => {
    let rows = db.all('applications');
    if (params.ngoId) {
      const eventIds = new Set(db.where('events', (e) => e.ngoId === params.ngoId).map((e) => e.id));
      rows = rows.filter((a) => eventIds.has(a.eventId));
    }
    rows = rows.map(enrichApplication);
    return applyQuery(rows, {
      ...params,
      searchFields: ['volunteerName', 'status'],
      filters: { eventId: params.eventId, volunteerId: params.volunteerId, status: params.status },
      sort: params.sort ?? { field: 'appliedAt', dir: 'desc' },
    });
  }),

  apply: fakeApi(({ eventId, volunteerId, motivation }) => {
    const event = db.byId('events', eventId);
    if (!event) throw new ApiError('Event not found', 404);
    if (event.status !== 'open') throw new ApiError('Applications are closed for this event.', 409);
    if (db.all('applications').some((a) => a.eventId === eventId && a.volunteerId === volunteerId)) {
      throw new ApiError('You have already applied to this event.', 409);
    }
    if (event.applicantsCount >= event.capacity * 2) {
      throw new ApiError('This event has reached its application limit.', 409);
    }

    const application = {
      id: makeId('app'),
      eventId,
      volunteerId,
      status: 'pending',
      motivation: motivation ?? '',
      appliedAt: new Date().toISOString(),
      decidedAt: null,
    };
    db.insert('applications', application);
    db.update('events', eventId, { applicantsCount: event.applicantsCount + 1 });

    const ngo = db.byId('ngos', event.ngoId);
    const volunteer = db.byId('volunteers', volunteerId);
    pushNotification(ngo?.userId, 'applicant', 'New application received', `${volunteer?.name} applied to “${event.title}”.`, {
      type: 'event',
      id: eventId,
    });
    return enrichApplication(application);
  }),

  decide: fakeApi((applicationId, status, decidedBy) => decideOne(applicationId, status, decidedBy)),

  bulkDecide: fakeApi((applicationIds, status, decidedBy) =>
    applicationIds.map((applicationId) => decideOne(applicationId, status, decidedBy))
  ),

  withdraw: fakeApi((applicationId) => {
    const application = db.update('applications', applicationId, {
      status: 'withdrawn',
      decidedAt: new Date().toISOString(),
    });
    if (!application) throw new ApiError('Application not found', 404);
    return enrichApplication(application);
  }),

  remove: fakeApi((applicationId) => ({ ok: db.remove('applications', applicationId) })),
};

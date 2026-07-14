import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { enrichEvent } from './enrich';
import { logActivity } from './activityLogs';

export const eventsApi = {
  list: fakeApi((params = {}) => {
    let rows = db.all('events').map(enrichEvent);
    if (params.upcoming) rows = rows.filter((e) => new Date(e.startsAt) >= new Date() && e.status === 'open');
    if (params.excludeDrafts) rows = rows.filter((e) => e.status !== 'draft');
    return applyQuery(rows, {
      ...params,
      searchFields: ['title', 'ngoName', 'city', 'category', 'cause'],
      filters: {
        ngoId: params.ngoId,
        status: params.status,
        category: params.category,
        city: params.city,
        mode: params.mode,
        cause: params.cause,
      },
      sort: params.sort ?? { field: 'startsAt', dir: params.upcoming ? 'asc' : 'desc' },
    });
  }),

  get: fakeApi((eventId) => {
    const event = db.byId('events', eventId);
    if (!event) throw new ApiError('Event not found', 404);
    return enrichEvent(event);
  }),

  create: fakeApi((data) => {
    const event = {
      id: makeId('evt'),
      applicantsCount: 0,
      acceptedCount: 0,
      isFlagged: false,
      status: data.status ?? 'draft',
      createdAt: new Date().toISOString(),
      ...data,
    };
    db.insert('events', event);
    db.update('ngos', event.ngoId, (ngo) => ({ eventsHosted: ngo.eventsHosted + 1 }));
    logActivity(event.ngoId, 'event.created', `created event “${event.title}”`);
    return enrichEvent(event);
  }),

  update: fakeApi((eventId, patch) => {
    const event = db.update('events', eventId, patch);
    if (!event) throw new ApiError('Event not found', 404);
    return enrichEvent(event);
  }),

  remove: fakeApi((eventId) => {
    if (!db.remove('events', eventId)) throw new ApiError('Event not found', 404);
    db.where('applications', (a) => a.eventId === eventId).forEach((a) => db.remove('applications', a.id));
    return { ok: true };
  }),

  setStatus: fakeApi((eventId, status) => {
    const event = db.update('events', eventId, { status });
    if (!event) throw new ApiError('Event not found', 404);
    logActivity(event.ngoId, `event.${status}`, `changed “${event.title}” to ${status}`);
    return enrichEvent(event);
  }),
};

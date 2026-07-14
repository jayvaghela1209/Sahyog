import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { enrichEvent } from './enrich';

export const volunteersApi = {
  list: fakeApi((params = {}) =>
    applyQuery(db.all('volunteers'), {
      ...params,
      searchFields: ['name', 'city'],
      filters: { city: params.city, companyId: params.companyId },
    })
  ),

  get: fakeApi((volunteerId) => {
    const volunteer = db.byId('volunteers', volunteerId);
    if (!volunteer) throw new ApiError('Volunteer not found', 404);
    return volunteer;
  }),

  update: fakeApi((volunteerId, patch) => {
    const volunteer = db.update('volunteers', volunteerId, patch);
    if (!volunteer) throw new ApiError('Volunteer not found', 404);
    if (patch.name) {
      db.update('users', volunteer.userId, { name: patch.name });
    }
    return volunteer;
  }),

  stats: fakeApi((volunteerId) => {
    const volunteer = db.byId('volunteers', volunteerId);
    if (!volunteer) throw new ApiError('Volunteer not found', 404);
    const applications = db.where('applications', (a) => a.volunteerId === volunteerId);
    const certificates = db.where('certificates', (c) => c.volunteerId === volunteerId && c.status === 'valid');
    const upcoming = applications.filter((a) => {
      const event = db.byId('events', a.eventId);
      return event && ['accepted', 'pending', 'shortlisted'].includes(a.status) && new Date(event.startsAt) > new Date();
    });
    const ranked = [...db.all('volunteers')].sort((a, b) => b.points - a.points);
    return {
      totalHours: volunteer.totalHours,
      eventsCompleted: volunteer.eventsCompleted,
      certificates: certificates.length,
      points: volunteer.points,
      level: volunteer.level,
      badges: volunteer.badges,
      rank: ranked.findIndex((v) => v.id === volunteerId) + 1,
      upcomingCount: upcoming.length,
      applicationsCount: applications.length,
    };
  }, { latency: [200, 450] }),

  leaderboard: fakeApi(({ limit = 20 } = {}) =>
    [...db.all('volunteers')]
      .sort((a, b) => b.points - a.points)
      .slice(0, limit)
      .map((volunteer, index) => ({ ...volunteer, rank: index + 1 }))
  ),

  toggleBookmark: fakeApi((volunteerId, kind, targetId) => {
    const volunteer = db.byId('volunteers', volunteerId);
    if (!volunteer) throw new ApiError('Volunteer not found', 404);
    const key = kind === 'event' ? 'eventIds' : 'ngoIds';
    const list = volunteer.bookmarks[key];
    const index = list.indexOf(targetId);
    if (index === -1) list.push(targetId);
    else list.splice(index, 1);
    db.update('volunteers', volunteerId, { bookmarks: volunteer.bookmarks });
    return { bookmarked: index === -1, bookmarks: volunteer.bookmarks };
  }, { latency: [100, 250], safe: true }),

  bookmarks: fakeApi((volunteerId) => {
    const volunteer = db.byId('volunteers', volunteerId);
    if (!volunteer) throw new ApiError('Volunteer not found', 404);
    return {
      events: volunteer.bookmarks.eventIds
        .map((eventId) => db.byId('events', eventId))
        .filter(Boolean)
        .map(enrichEvent),
      ngos: volunteer.bookmarks.ngoIds.map((ngoId) => db.byId('ngos', ngoId)).filter(Boolean),
    };
  }),
};

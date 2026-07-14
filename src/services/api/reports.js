import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';

/** Compute a fresh summary from live data at generation time. */
function buildSummary(ownerRole, profileId) {
  if (ownerRole === 'corporate') {
    const company = db.byId('companies', profileId);
    const employees = db.where('volunteers', (v) => v.companyId === profileId);
    const donations = db.where('donations', (d) => d.companyId === profileId && d.status === 'completed');
    return {
      totalSpend: company?.csrSpent ?? 0,
      employeesParticipated: employees.filter((v) => v.eventsCompleted > 0).length,
      volunteerHours: employees.reduce((sum, v) => sum + v.totalHours, 0),
      ngoPartners: new Set(donations.map((d) => d.ngoId)).size,
      campaigns: db.where('campaigns', (c) => c.companyId === profileId).length,
    };
  }
  if (ownerRole === 'ngo') {
    const ngo = db.byId('ngos', profileId);
    const events = db.where('events', (e) => e.ngoId === profileId);
    const eventIds = new Set(events.map((e) => e.id));
    return {
      eventsHosted: events.length,
      volunteersEngaged: ngo?.volunteersCount ?? 0,
      volunteerHours: db.where('attendance', (a) => eventIds.has(a.eventId)).reduce((sum, a) => sum + a.hours, 0),
      beneficiaries: events.length * 45,
      avgRating: ngo?.rating ?? 0,
    };
  }
  const volunteer = db.byId('volunteers', profileId);
  return {
    volunteerHours: volunteer?.totalHours ?? 0,
    eventsCompleted: volunteer?.eventsCompleted ?? 0,
    certificates: db.where('certificates', (c) => c.volunteerId === profileId && c.status === 'valid').length,
    points: volunteer?.points ?? 0,
  };
}

export const reportsApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('reports');
    return applyQuery(rows, {
      ...params,
      searchFields: ['title', 'period', 'type'],
      filters: { ownerId: params.ownerId, ownerRole: params.ownerRole, type: params.type },
      sort: { field: 'generatedAt', dir: 'desc' },
    });
  }),

  generate: fakeApi(({ ownerId, ownerRole, profileId, type, title, period }) => {
    const report = db.insert('reports', {
      id: makeId('rpt'),
      ownerId,
      ownerRole,
      type,
      title,
      period,
      status: 'ready',
      generatedAt: new Date().toISOString(),
      summary: buildSummary(ownerRole, profileId),
    });
    return report;
  }, { latency: [900, 1800] }),

  remove: fakeApi((reportId) => {
    if (!db.remove('reports', reportId)) throw new ApiError('Report not found', 404);
    return { ok: true };
  }),
};

import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { logActivity } from './activityLogs';

function enrichFlag(flag) {
  const reporter = db.byId('users', flag.reporterId);
  let targetLabel = flag.entityRef.id;
  if (flag.entityRef.type === 'event') targetLabel = db.byId('events', flag.entityRef.id)?.title ?? 'Deleted event';
  if (flag.entityRef.type === 'ngo') targetLabel = db.byId('ngos', flag.entityRef.id)?.name ?? 'Deleted NGO';
  if (flag.entityRef.type === 'review') {
    const review = db.byId('reviews', flag.entityRef.id);
    targetLabel = review ? `Review by ${db.byId('volunteers', review.volunteerId)?.name ?? 'volunteer'}` : 'Deleted review';
  }
  return { ...flag, reporterName: reporter?.name ?? 'Unknown', targetType: flag.entityRef.type, targetLabel };
}

export const flagsApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('flags').map(enrichFlag);
    return applyQuery(rows, {
      ...params,
      searchFields: ['reason', 'targetLabel', 'reporterName'],
      filters: { status: params.status, targetType: params.targetType },
      sort: { field: 'createdAt', dir: 'desc' },
    });
  }),

  create: fakeApi((data) => {
    const flag = db.insert('flags', {
      id: makeId('flg'),
      status: 'open',
      resolvedBy: null,
      createdAt: new Date().toISOString(),
      details: '',
      ...data,
    });
    return enrichFlag(flag);
  }),

  updateStatus: fakeApi((flagId, status, adminUserId) => {
    const flag = db.update('flags', flagId, {
      status,
      resolvedBy: ['resolved', 'dismissed'].includes(status) ? adminUserId : null,
    });
    if (!flag) throw new ApiError('Flag not found', 404);
    if (status === 'dismissed' && flag.entityRef.type === 'event') {
      db.update('events', flag.entityRef.id, { isFlagged: false });
    }
    logActivity(adminUserId, `flag.${status}`, `${status} a content flag`);
    return enrichFlag(flag);
  }),

  remove: fakeApi((flagId) => ({ ok: db.remove('flags', flagId) })),
};

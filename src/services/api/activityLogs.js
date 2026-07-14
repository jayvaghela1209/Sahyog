import { db } from '../db';
import { fakeApi, applyQuery } from '../fakeApi';
import { makeId } from '@/lib/id';

/** Synchronous helper other services call to record admin-visible activity. */
export function logActivity(actorProfileOrUserId, action, label) {
  const user =
    db.byId('users', actorProfileOrUserId) ??
    db.all('users').find((u) => u.profileId === actorProfileOrUserId) ??
    null;
  db.insert('activityLogs', {
    id: makeId('log'),
    actorId: user?.id ?? actorProfileOrUserId,
    actorName: user?.name ?? 'System',
    actorRole: user?.role ?? 'system',
    action,
    label,
    at: new Date().toISOString(),
  });
}

export const activityLogsApi = {
  list: fakeApi((params = {}) => {
    const rows = [...db.all('activityLogs')].sort((a, b) => (a.at < b.at ? 1 : -1));
    return applyQuery(rows, {
      ...params,
      searchFields: ['actorName', 'action', 'label'],
      filters: { actorRole: params.role, action: params.action },
    });
  }),
};

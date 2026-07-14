import { db } from '../db';
import { fakeApi } from '../fakeApi';
import { makeId } from '@/lib/id';

/** Synchronous helper other services call to fan out notifications. */
export function pushNotification(userId, type, title, body, entityRef = null) {
  if (!userId) return;
  db.insert('notifications', {
    id: makeId('ntf'),
    userId,
    type,
    title,
    body,
    entityRef,
    readAt: null,
    createdAt: new Date().toISOString(),
  });
}

export const notificationsApi = {
  list: fakeApi(({ userId, status } = {}) => {
    let rows = db.where('notifications', (n) => n.userId === userId);
    if (status === 'unread') rows = rows.filter((n) => !n.readAt);
    if (status === 'read') rows = rows.filter((n) => Boolean(n.readAt));
    return [...rows].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, { latency: [120, 350] }),

  unreadCount: fakeApi(
    (userId) => db.where('notifications', (n) => n.userId === userId && !n.readAt).length,
    { latency: [80, 200], safe: true }
  ),

  markRead: fakeApi((notificationId) => db.update('notifications', notificationId, { readAt: new Date().toISOString() }), {
    latency: [80, 200],
    safe: true,
  }),

  markAllRead: fakeApi((userId) => {
    const at = new Date().toISOString();
    db.where('notifications', (n) => n.userId === userId && !n.readAt).forEach((n) =>
      db.update('notifications', n.id, { readAt: at })
    );
    return { ok: true };
  }, { safe: true }),

  remove: fakeApi((notificationId) => ({ ok: db.remove('notifications', notificationId) }), { safe: true }),
};

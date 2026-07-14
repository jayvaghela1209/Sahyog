import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { logActivity } from './activityLogs';

export const usersApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('users').map((user) => {
      // never expose passwords, even in a mock
      const { password: _password, ...safe } = user;
      return safe;
    });
    return applyQuery(rows, {
      ...params,
      searchFields: ['name', 'email'],
      filters: { role: params.role, status: params.status },
      sort: params.sort ?? { field: 'createdAt', dir: 'desc' },
    });
  }),

  setStatus: fakeApi((userId, status, adminUserId) => {
    const user = db.update('users', userId, { status });
    if (!user) throw new ApiError('User not found', 404);
    logActivity(adminUserId, `user.${status}`, `${status === 'active' ? 'reactivated' : status} ${user.name}'s account`);
    const { password: _password, ...safe } = user;
    return safe;
  }),

  remove: fakeApi((userId) => {
    const user = db.byId('users', userId);
    if (!user) throw new ApiError('User not found', 404);
    db.remove('users', userId);
    return { ok: true };
  }),
};

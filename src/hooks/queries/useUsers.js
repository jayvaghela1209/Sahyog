import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/services/api/users';
import { useApiMutation, useUndoableRemove } from './utils';

export const useUsersList = (params = {}) =>
  useQuery({ queryKey: ['users', 'list', params], queryFn: () => usersApi.list(params) });

export const useSetUserStatus = () =>
  useApiMutation(({ id, status, adminUserId }) => usersApi.setStatus(id, status, adminUserId), {
    invalidate: ['users', 'activityLogs'],
    successMessage: (user) => `${user.name}'s account is now ${user.status}`,
  });

export const useRemoveUser = () =>
  useUndoableRemove({ rootKey: 'users', removeFn: (id) => usersApi.remove(id), message: 'User removed' });

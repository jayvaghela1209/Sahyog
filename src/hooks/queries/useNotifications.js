import { useQuery } from '@tanstack/react-query';
import { notificationsApi } from '@/services/api/notifications';
import { useApiMutation } from './utils';

export const useNotifications = (userId, status = 'all') =>
  useQuery({
    queryKey: ['notifications', 'list', { userId, status }],
    queryFn: () => notificationsApi.list({ userId, status }),
    enabled: Boolean(userId),
  });

export const useUnreadCount = (userId) =>
  useQuery({
    queryKey: ['notifications', 'unread', userId],
    queryFn: () => notificationsApi.unreadCount(userId),
    enabled: Boolean(userId),
    refetchInterval: 60_000,
  });

export const useMarkNotificationRead = () =>
  useApiMutation((id) => notificationsApi.markRead(id), { invalidate: ['notifications'] });

export const useMarkAllNotificationsRead = () =>
  useApiMutation((userId) => notificationsApi.markAllRead(userId), {
    invalidate: ['notifications'],
    successMessage: 'All notifications marked as read',
  });

export const useRemoveNotification = () =>
  useApiMutation((id) => notificationsApi.remove(id), { invalidate: ['notifications'] });

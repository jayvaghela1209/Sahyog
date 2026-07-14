import { useQuery } from '@tanstack/react-query';
import { volunteersApi } from '@/services/api/volunteers';
import { useApiMutation } from './utils';

export const useVolunteersList = (params = {}) =>
  useQuery({ queryKey: ['volunteers', 'list', params], queryFn: () => volunteersApi.list(params) });

export const useVolunteer = (volunteerId) =>
  useQuery({
    queryKey: ['volunteers', 'detail', volunteerId],
    queryFn: () => volunteersApi.get(volunteerId),
    enabled: Boolean(volunteerId),
  });

export const useVolunteerStats = (volunteerId) =>
  useQuery({
    queryKey: ['volunteers', 'stats', volunteerId],
    queryFn: () => volunteersApi.stats(volunteerId),
    enabled: Boolean(volunteerId),
  });

export const useLeaderboard = (limit = 20) =>
  useQuery({ queryKey: ['volunteers', 'leaderboard', limit], queryFn: () => volunteersApi.leaderboard({ limit }) });

export const useUpdateVolunteer = () =>
  useApiMutation(({ id, ...patch }) => volunteersApi.update(id, patch), {
    invalidate: ['volunteers'],
    successMessage: 'Profile updated',
  });

export const useToggleBookmark = () =>
  useApiMutation(({ volunteerId, kind, targetId }) => volunteersApi.toggleBookmark(volunteerId, kind, targetId), {
    invalidate: [['volunteers', 'bookmarks'], ['volunteers', 'detail']],
    successMessage: (result) => (result.bookmarked ? 'Added to bookmarks' : 'Removed from bookmarks'),
  });

export const useBookmarks = (volunteerId) =>
  useQuery({
    queryKey: ['volunteers', 'bookmarks', volunteerId],
    queryFn: () => volunteersApi.bookmarks(volunteerId),
    enabled: Boolean(volunteerId),
  });

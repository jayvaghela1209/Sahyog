import { useQuery } from '@tanstack/react-query';
import { flagsApi } from '@/services/api/flags';
import { useApiMutation } from './utils';

export const useFlagsList = (params = {}) =>
  useQuery({ queryKey: ['flags', 'list', params], queryFn: () => flagsApi.list(params) });

export const useCreateFlag = () =>
  useApiMutation((data) => flagsApi.create(data), {
    invalidate: ['flags'],
    successMessage: 'Report submitted — our team will review it.',
  });

export const useUpdateFlagStatus = () =>
  useApiMutation(({ id, status, adminUserId }) => flagsApi.updateStatus(id, status, adminUserId), {
    invalidate: ['flags', 'events', 'reviews', 'activityLogs'],
    successMessage: (flag) => `Flag ${flag.status}`,
  });

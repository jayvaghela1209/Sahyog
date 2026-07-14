import { useQuery } from '@tanstack/react-query';
import { activityLogsApi } from '@/services/api/activityLogs';

export const useActivityLogs = (params = {}) =>
  useQuery({ queryKey: ['activityLogs', 'list', params], queryFn: () => activityLogsApi.list(params) });

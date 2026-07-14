import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/services/api/reports';
import { useApiMutation, useUndoableRemove } from './utils';

export const useReportsList = (params = {}) =>
  useQuery({ queryKey: ['reports', 'list', params], queryFn: () => reportsApi.list(params) });

export const useGenerateReport = () =>
  useApiMutation((data) => reportsApi.generate(data), {
    invalidate: ['reports'],
    successMessage: (report) => `“${report.title}” is ready`,
  });

export const useRemoveReport = () =>
  useUndoableRemove({ rootKey: 'reports', removeFn: (id) => reportsApi.remove(id), message: 'Report deleted' });

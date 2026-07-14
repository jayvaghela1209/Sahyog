import { useQuery } from '@tanstack/react-query';
import { applicationsApi } from '@/services/api/applications';
import { useApiMutation } from './utils';

const INVALIDATE = ['applications', 'events', 'notifications', 'volunteers'];

export const useApplicationsList = (params = {}, options = {}) =>
  useQuery({
    queryKey: ['applications', 'list', params],
    queryFn: () => applicationsApi.list(params),
    ...options,
  });

export const useApply = () =>
  useApiMutation((data) => applicationsApi.apply(data), {
    invalidate: INVALIDATE,
    successMessage: 'Application submitted — the NGO has been notified.',
  });

export const useDecideApplication = () =>
  useApiMutation(({ id, status, decidedBy }) => applicationsApi.decide(id, status, decidedBy), {
    invalidate: INVALIDATE,
    successMessage: (application) => `Application ${application.status}`,
  });

export const useBulkDecide = () =>
  useApiMutation(({ ids, status, decidedBy }) => applicationsApi.bulkDecide(ids, status, decidedBy), {
    invalidate: INVALIDATE,
    successMessage: (rows) => `${rows.length} application${rows.length > 1 ? 's' : ''} ${rows[0]?.status ?? 'updated'}`,
  });

export const useWithdrawApplication = () =>
  useApiMutation((id) => applicationsApi.withdraw(id), {
    invalidate: INVALIDATE,
    successMessage: 'Application withdrawn',
  });

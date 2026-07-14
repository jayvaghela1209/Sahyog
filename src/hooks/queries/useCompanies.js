import { useQuery } from '@tanstack/react-query';
import { companiesApi } from '@/services/api/companies';
import { useApiMutation, useUndoableRemove } from './utils';

export const useCompaniesList = (params = {}) =>
  useQuery({ queryKey: ['companies', 'list', params], queryFn: () => companiesApi.list(params) });

export const useCompany = (companyId) =>
  useQuery({
    queryKey: ['companies', 'detail', companyId],
    queryFn: () => companiesApi.get(companyId),
    enabled: Boolean(companyId),
  });

export const useCompanyStats = (companyId) =>
  useQuery({
    queryKey: ['companies', 'stats', companyId],
    queryFn: () => companiesApi.stats(companyId),
    enabled: Boolean(companyId),
  });

export const useEmployees = (companyId) =>
  useQuery({
    queryKey: ['companies', 'employees', companyId],
    queryFn: () => companiesApi.employees(companyId),
    enabled: Boolean(companyId),
  });

export const useUpdateCompany = () =>
  useApiMutation(({ id, ...patch }) => companiesApi.update(id, patch), {
    invalidate: ['companies'],
    successMessage: 'Company profile updated',
  });

export const useRemoveCompany = () =>
  useUndoableRemove({ rootKey: 'companies', removeFn: (id) => companiesApi.remove(id), message: 'Company removed' });

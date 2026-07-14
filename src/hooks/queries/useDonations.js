import { useQuery } from '@tanstack/react-query';
import { donationsApi } from '@/services/api/donations';
import { useApiMutation, useUndoableRemove } from './utils';

export const useDonationsList = (params = {}) =>
  useQuery({ queryKey: ['donations', 'list', params], queryFn: () => donationsApi.list(params) });

export const useCreateDonation = () =>
  useApiMutation((data) => donationsApi.create(data), {
    invalidate: ['donations', 'companies', 'campaigns', 'notifications'],
    successMessage: 'Donation recorded',
  });

export const useRemoveDonation = () =>
  useUndoableRemove({
    rootKey: 'donations',
    removeFn: (id) => donationsApi.remove(id),
    message: 'Donation removed',
    invalidate: ['companies', 'campaigns'],
  });

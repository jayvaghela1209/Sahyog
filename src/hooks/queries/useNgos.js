import { useQuery } from '@tanstack/react-query';
import { ngosApi } from '@/services/api/ngos';
import { useApiMutation, useUndoableRemove } from './utils';

export const useNgosList = (params = {}) =>
  useQuery({ queryKey: ['ngos', 'list', params], queryFn: () => ngosApi.list(params) });

export const useNgo = (ngoId) =>
  useQuery({ queryKey: ['ngos', 'detail', ngoId], queryFn: () => ngosApi.get(ngoId), enabled: Boolean(ngoId) });

export const useNgoStats = (ngoId) =>
  useQuery({ queryKey: ['ngos', 'stats', ngoId], queryFn: () => ngosApi.stats(ngoId), enabled: Boolean(ngoId) });

export const useUpdateNgo = () =>
  useApiMutation(({ id, ...patch }) => ngosApi.update(id, patch), {
    invalidate: ['ngos'],
    successMessage: 'Organisation profile updated',
  });

export const useSubmitVerification = () =>
  useApiMutation(({ id, docs }) => ngosApi.submitVerification(id, docs), {
    invalidate: ['ngos'],
    successMessage: 'Documents submitted for review',
  });

export const useReviewVerification = () =>
  useApiMutation(({ id, status, note, adminUserId }) => ngosApi.reviewVerification(id, status, note, adminUserId), {
    invalidate: ['ngos', 'notifications', 'activityLogs'],
    successMessage: (ngo) => `Verification ${ngo.verification.status}`,
  });

export const useRemoveNgo = () =>
  useUndoableRemove({ rootKey: 'ngos', removeFn: (id) => ngosApi.remove(id), message: 'NGO removed' });

import { useQuery } from '@tanstack/react-query';
import { campaignsApi } from '@/services/api/campaigns';
import { useApiMutation, useUndoableRemove } from './utils';

export const useCampaignsList = (params = {}) =>
  useQuery({ queryKey: ['campaigns', 'list', params], queryFn: () => campaignsApi.list(params) });

export const useCampaign = (campaignId) =>
  useQuery({
    queryKey: ['campaigns', 'detail', campaignId],
    queryFn: () => campaignsApi.get(campaignId),
    enabled: Boolean(campaignId),
  });

export const useCreateCampaign = () =>
  useApiMutation((data) => campaignsApi.create(data), {
    invalidate: ['campaigns'],
    successMessage: (campaign) => `Campaign “${campaign.name}” created`,
  });

export const useUpdateCampaign = () =>
  useApiMutation(({ id, ...patch }) => campaignsApi.update(id, patch), {
    invalidate: ['campaigns'],
    successMessage: 'Campaign updated',
  });

export const useRemoveCampaign = () =>
  useUndoableRemove({ rootKey: 'campaigns', removeFn: (id) => campaignsApi.remove(id), message: 'Campaign deleted' });

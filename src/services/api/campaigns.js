import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { enrichDonation } from './enrich';
import { logActivity } from './activityLogs';

function enrichCampaign(campaign) {
  return {
    ...campaign,
    ngos: campaign.ngoIds.map((ngoId) => db.byId('ngos', ngoId)).filter(Boolean).map((n) => ({
      id: n.id,
      name: n.name,
      city: n.city,
      verified: n.verification.status === 'verified',
    })),
    progress: campaign.goalAmount ? Math.min(100, Math.round((campaign.raised / campaign.goalAmount) * 100)) : 0,
  };
}

export const campaignsApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('campaigns').map(enrichCampaign);
    return applyQuery(rows, {
      ...params,
      searchFields: ['name'],
      filters: { companyId: params.companyId, status: params.status },
      sort: params.sort ?? { field: 'startsAt', dir: 'desc' },
    });
  }),

  get: fakeApi((campaignId) => {
    const campaign = db.byId('campaigns', campaignId);
    if (!campaign) throw new ApiError('Campaign not found', 404);
    return {
      ...enrichCampaign(campaign),
      donations: db.where('donations', (d) => d.campaignId === campaignId).map(enrichDonation),
    };
  }),

  create: fakeApi((data) => {
    const campaign = db.insert('campaigns', {
      id: makeId('cmp'),
      raised: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
      ...data,
    });
    logActivity(campaign.companyId, 'campaign.created', `created campaign “${campaign.name}”`);
    return enrichCampaign(campaign);
  }),

  update: fakeApi((campaignId, patch) => {
    const campaign = db.update('campaigns', campaignId, patch);
    if (!campaign) throw new ApiError('Campaign not found', 404);
    return enrichCampaign(campaign);
  }),

  remove: fakeApi((campaignId) => ({ ok: db.remove('campaigns', campaignId) })),
};

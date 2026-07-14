import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';
import { enrichDonation } from './enrich';
import { pushNotification } from './notifications';
import { logActivity } from './activityLogs';

export const donationsApi = {
  list: fakeApi((params = {}) => {
    const rows = db.all('donations').map(enrichDonation);
    return applyQuery(rows, {
      ...params,
      searchFields: ['companyName', 'ngoName', 'receiptNo', 'campaignName'],
      filters: { companyId: params.companyId, ngoId: params.ngoId, campaignId: params.campaignId, status: params.status },
      sort: params.sort ?? { field: 'date', dir: 'desc' },
    });
  }),

  create: fakeApi((data) => {
    const donation = db.insert('donations', {
      id: makeId('don'),
      status: 'completed',
      receiptNo: `RCPT-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`,
      date: new Date().toISOString(),
      note: '',
      campaignId: null,
      ...data,
    });
    if (donation.status === 'completed') {
      db.update('companies', donation.companyId, (c) => ({ csrSpent: c.csrSpent + donation.amount }));
      if (donation.campaignId) {
        db.update('campaigns', donation.campaignId, (c) => ({ raised: c.raised + donation.amount }));
      }
      const ngo = db.byId('ngos', donation.ngoId);
      const company = db.byId('companies', donation.companyId);
      pushNotification(ngo?.userId, 'donation', 'Donation received', `${company?.name} contributed to your programs.`, {
        type: 'donation',
        id: donation.id,
      });
      logActivity(donation.companyId, 'donation.recorded', `recorded a donation to ${ngo?.name}`);
    }
    return enrichDonation(donation);
  }),

  remove: fakeApi((donationId) => {
    const donation = db.byId('donations', donationId);
    if (!donation) throw new ApiError('Donation not found', 404);
    if (donation.status === 'completed') {
      db.update('companies', donation.companyId, (c) => ({ csrSpent: Math.max(0, c.csrSpent - donation.amount) }));
      if (donation.campaignId) {
        db.update('campaigns', donation.campaignId, (c) => ({ raised: Math.max(0, c.raised - donation.amount) }));
      }
    }
    return { ok: db.remove('donations', donationId) };
  }),
};

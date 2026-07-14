import { db } from '../db';
import { fakeApi, applyQuery, ApiError } from '../fakeApi';

export const companiesApi = {
  list: fakeApi((params = {}) =>
    applyQuery(db.all('companies'), {
      ...params,
      searchFields: ['name', 'industry', 'city'],
      filters: { industry: params.industry, city: params.city },
    })
  ),

  get: fakeApi((companyId) => {
    const company = db.byId('companies', companyId);
    if (!company) throw new ApiError('Company not found', 404);
    return company;
  }),

  update: fakeApi((companyId, patch) => {
    const company = db.update('companies', companyId, patch);
    if (!company) throw new ApiError('Company not found', 404);
    return company;
  }),

  employees: fakeApi((companyId) =>
    db
      .where('volunteers', (v) => v.companyId === companyId)
      .map((volunteer) => ({
        ...volunteer,
        participation: volunteer.eventsCompleted > 0,
      }))
      .sort((a, b) => b.totalHours - a.totalHours)
  ),

  stats: fakeApi((companyId) => {
    const company = db.byId('companies', companyId);
    if (!company) throw new ApiError('Company not found', 404);
    const employees = db.where('volunteers', (v) => v.companyId === companyId);
    const active = employees.filter((v) => v.eventsCompleted > 0);
    const donations = db.where('donations', (d) => d.companyId === companyId && d.status === 'completed');
    const campaigns = db.where('campaigns', (c) => c.companyId === companyId);
    const ngoIds = new Set(donations.map((d) => d.ngoId));
    return {
      csrBudget: company.csrBudget,
      csrSpent: company.csrSpent,
      budgetUtilisation: company.csrBudget ? Math.round((company.csrSpent / company.csrBudget) * 100) : 0,
      employeesRegistered: employees.length,
      employeesActive: active.length,
      participationRate: employees.length ? Math.round((active.length / employees.length) * 100) : 0,
      employeeHours: employees.reduce((sum, v) => sum + v.totalHours, 0),
      ngoPartners: ngoIds.size,
      activeCampaigns: campaigns.filter((c) => c.status === 'active').length,
      donationCount: donations.length,
    };
  }, { latency: [200, 450] }),

  remove: fakeApi((companyId) => ({ ok: db.remove('companies', companyId) })),
};

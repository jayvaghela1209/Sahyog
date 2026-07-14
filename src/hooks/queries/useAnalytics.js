import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/services/api/analytics';

export const usePlatformAnalytics = () =>
  useQuery({ queryKey: ['analytics', 'platform'], queryFn: () => analyticsApi.platform() });

export const useVolunteerAnalytics = (volunteerId) =>
  useQuery({
    queryKey: ['analytics', 'volunteer', volunteerId],
    queryFn: () => analyticsApi.volunteer(volunteerId),
    enabled: Boolean(volunteerId),
  });

export const useNgoAnalytics = (ngoId) =>
  useQuery({
    queryKey: ['analytics', 'ngo', ngoId],
    queryFn: () => analyticsApi.ngo(ngoId),
    enabled: Boolean(ngoId),
  });

export const useCompanyAnalytics = (companyId) =>
  useQuery({
    queryKey: ['analytics', 'company', companyId],
    queryFn: () => analyticsApi.company(companyId),
    enabled: Boolean(companyId),
  });

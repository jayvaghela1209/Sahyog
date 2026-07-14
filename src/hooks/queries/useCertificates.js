import { useQuery } from '@tanstack/react-query';
import { certificatesApi } from '@/services/api/certificates';
import { useApiMutation } from './utils';

export const useCertificatesList = (params = {}) =>
  useQuery({ queryKey: ['certificates', 'list', params], queryFn: () => certificatesApi.list(params) });

export const useCertificate = (certificateId) =>
  useQuery({
    queryKey: ['certificates', 'detail', certificateId],
    queryFn: () => certificatesApi.get(certificateId),
    enabled: Boolean(certificateId),
  });

export const useIssueCertificate = () =>
  useApiMutation((data) => certificatesApi.issue(data), {
    invalidate: ['certificates', 'notifications'],
    successMessage: (certificate) => `Certificate ${certificate.code} issued`,
  });

export const useRevokeCertificate = () =>
  useApiMutation((id) => certificatesApi.revoke(id), {
    invalidate: ['certificates'],
    successMessage: 'Certificate revoked',
  });

export const useRestoreCertificate = () =>
  useApiMutation((id) => certificatesApi.restore(id), {
    invalidate: ['certificates'],
    successMessage: 'Certificate restored',
  });

/** Public verification — exposed as a mutation so the page controls when it runs. */
export const useVerifyCertificate = () =>
  useApiMutation((code) => certificatesApi.verifyByCode(code), { errorMessage: 'Verification failed — try again.' });

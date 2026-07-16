import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Award } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useCertificatesList } from '@/hooks/queries/useCertificates';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabsList } from '@/components/ui/Tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { CertificateCard } from '../components/CertificateCard';

function CertificateSkeleton() {
  return (
    <Card className="p-1.5">
      <div className="space-y-3 rounded-[15px] border border-dashed border-border p-5">
        <div className="flex items-center justify-between">
          <Skeleton className="size-9 rounded-xl" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-9 w-full rounded-xl" />
        <div className="flex gap-2">
          <Skeleton className="h-8.5 flex-1 rounded-btn" />
          <Skeleton className="h-8.5 flex-1 rounded-btn" />
        </div>
      </div>
    </Card>
  );
}

export default function Certificates() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useCertificatesList({ volunteerId: profileId });
  const [tab, setTab] = useState('all');

  const certificates = data ?? [];
  const filtered = tab === 'all' ? certificates : certificates.filter((row) => row.status === tab);

  const tabItems = [
    { value: 'all', label: 'All', count: certificates.length },
    { value: 'valid', label: 'Valid', count: certificates.filter((row) => row.status === 'valid').length },
    { value: 'revoked', label: 'Revoked', count: certificates.filter((row) => row.status === 'revoked').length },
  ];

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="Every certificate you've earned — download, share or verify them any time."
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList
            items={tabItems}
            variant="pill"
            className="mb-5"
            aria-label="Filter certificates by status"
          />

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CertificateSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-card border border-border bg-surface">
              <EmptyState
                icon={Award}
                title={tab === 'all' ? 'No certificates yet' : `No ${tab} certificates`}
                description={
                  tab === 'all'
                    ? 'Complete an event and the NGO will issue your certificate here.'
                    : 'Certificates will move here as their status changes.'
                }
                actionLabel="Browse events"
                onAction={() => navigate(PATHS.volunteer.events)}
              />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((certificate, index) => (
                <CertificateCard key={certificate.id} certificate={certificate} index={index} />
              ))}
            </div>
          )}
        </Tabs>
      )}
    </div>
  );
}

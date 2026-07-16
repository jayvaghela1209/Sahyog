import { useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CheckCircle2, Flag, Search, XCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useFlagsList, useUpdateFlagStatus } from '@/hooks/queries/useFlags';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabsContent, TabsList } from '@/components/ui/Tabs';
import { ModerationCard } from '../components/ModerationCard';

const QUEUE_TABS = [
  { value: 'open', label: 'Open', icon: Flag },
  { value: 'reviewing', label: 'Reviewing', icon: Search },
  { value: 'resolved', label: 'Resolved', icon: CheckCircle2 },
  { value: 'dismissed', label: 'Dismissed', icon: XCircle },
];

const EMPTY_COPY = {
  open: 'Queue is clear. No new reports from the community.',
  reviewing: 'Nothing is under review right now.',
  resolved: 'No resolved flags yet.',
  dismissed: 'No dismissed flags yet.',
};

function QueueSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Card key={i} className="flex items-start gap-4 p-5">
          <Skeleton className="size-10 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2.5">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function Moderation() {
  const { user } = useAuth();
  const [tab, setTab] = useState('open');

  const { data, isLoading, isError, refetch } = useFlagsList();
  const updateFlagStatus = useUpdateFlagStatus();

  const byStatus = useMemo(() => {
    const flags = Array.isArray(data) ? data : [];
    return QUEUE_TABS.reduce((acc, { value }) => {
      acc[value] = flags.filter((flag) => flag.status === value);
      return acc;
    }, {});
  }, [data]);

  return (
    <div>
      <PageHeader
        title="Moderation"
        description="Community reports on events, reviews and NGOs — triage, review and resolve."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList
            variant="pill"
            className="mb-5 max-w-full overflow-x-auto no-scrollbar"
            items={QUEUE_TABS.map((t) => ({
              ...t,
              count: isLoading ? undefined : byStatus[t.value].length,
            }))}
          />

          {QUEUE_TABS.map(({ value }) => (
            <TabsContent key={value} value={value}>
              {isLoading ? (
                <QueueSkeleton />
              ) : byStatus[value].length === 0 ? (
                <Card>
                  <EmptyState
                    icon={value === 'open' ? CheckCircle2 : Flag}
                    title="Queue is clear"
                    description={EMPTY_COPY[value]}
                  />
                </Card>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {byStatus[value].map((flag) => (
                      <ModerationCard
                        key={flag.id}
                        flag={flag}
                        onSetStatus={(status) =>
                          updateFlagStatus.mutateAsync({ id: flag.id, status, adminUserId: user.id })
                        }
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}

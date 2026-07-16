import { useMemo, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useApplicationsList } from '@/hooks/queries/useApplications';
import { useEventsList } from '@/hooks/queries/useEvents';
import { formatDate } from '@/lib/date';
import { Combobox } from '@/components/ui/Combobox';
import { Tabs, TabsList } from '@/components/ui/Tabs';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { ApplicationsTable } from '../components/ApplicationsTable';

const TAB_STATUSES = ['all', 'pending', 'shortlisted', 'accepted', 'rejected'];
const TAB_LABELS = {
  all: 'All',
  pending: 'Pending',
  shortlisted: 'Shortlisted',
  accepted: 'Accepted',
  rejected: 'Rejected',
};

export default function Applicants() {
  const { profileId } = useAuth();
  const [eventId, setEventId] = useState(null);
  const [tab, setTab] = useState('all');
  const events = useEventsList({ ngoId: profileId });
  const { data, isLoading, isError, refetch } = useApplicationsList({ ngoId: profileId, eventId });

  const counts = useMemo(() => {
    const base = { all: (data ?? []).length };
    TAB_STATUSES.slice(1).forEach((status) => {
      base[status] = (data ?? []).filter((application) => application.status === status).length;
    });
    return base;
  }, [data]);

  const filtered = useMemo(
    () => (tab === 'all' ? data ?? [] : (data ?? []).filter((application) => application.status === tab)),
    [data, tab]
  );

  const eventOptions = useMemo(
    () => [
      { value: 'all', label: 'All events' },
      ...(events.data ?? []).map((event) => ({
        value: event.id,
        label: event.title,
        hint: formatDate(event.startsAt),
      })),
    ],
    [events.data]
  );

  return (
    <div>
      <PageHeader
        title="Applicants"
        description="One pipeline for every application across your events."
      />

      <Tabs value={tab} onValueChange={setTab} className="mb-5">
        <TabsList
          variant="pill"
          items={TAB_STATUSES.map((status) => ({
            value: status,
            label: TAB_LABELS[status],
            count: counts[status],
          }))}
        />
      </Tabs>

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <ApplicationsTable
          data={filtered}
          loading={isLoading}
          showEventColumn
          exportFilename="applicants.csv"
          toolbar={
            <Combobox
              className="w-full sm:w-64"
              value={eventId ?? 'all'}
              onValueChange={(value) => setEventId(!value || value === 'all' ? null : value)}
              options={eventOptions}
              placeholder="Filter by event"
              searchPlaceholder="Search events…"
            />
          }
          emptyState={{
            title: tab === 'all' ? 'No applications yet' : `No ${tab} applications`,
            description:
              tab === 'all'
                ? 'Applications will appear here as volunteers apply to your events.'
                : 'Try another status tab or clear the event filter.',
          }}
        />
      )}
    </div>
  );
}

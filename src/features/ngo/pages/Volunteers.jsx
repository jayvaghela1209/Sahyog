import { useMemo } from 'react';
import { Clock, Repeat, Users } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { formatHours, formatNumber, formatPercent } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useAttendanceList } from '@/hooks/queries/useAttendance';
import { Avatar } from '@/components/ui/Avatar';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';

const columns = [
  {
    accessorKey: 'name',
    header: 'Volunteer',
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.original.name} seed={row.original.volunteerId} size="sm" />
        <span className="font-medium text-text">{row.original.name}</span>
      </div>
    ),
  },
  {
    accessorKey: 'events',
    header: 'Events attended',
    cell: ({ row }) => <span className="stat-figure">{formatNumber(row.original.events)}</span>,
  },
  {
    accessorKey: 'hours',
    header: 'Hours with you',
    cell: ({ row }) => <span className="stat-figure text-muted">{formatHours(row.original.hours)}</span>,
  },
  {
    accessorKey: 'lastEventDate',
    header: 'Last event',
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted">{formatDate(row.original.lastEventDate)}</span>
    ),
  },
];

export default function Volunteers() {
  const { profileId } = useAuth();
  const { data, isLoading, isError, refetch } = useAttendanceList({ ngoId: profileId });

  const roster = useMemo(() => {
    const map = new Map();
    (data ?? []).forEach((row) => {
      const current =
        map.get(row.volunteerId) ??
        { volunteerId: row.volunteerId, name: row.volunteerName, events: 0, hours: 0, lastEventDate: null };
      if (row.status !== 'absent') current.events += 1;
      current.hours += row.hours;
      if (!current.lastEventDate || (row.eventDate ?? '') > current.lastEventDate) {
        current.lastEventDate = row.eventDate;
      }
      map.set(row.volunteerId, current);
    });
    return [...map.values()].sort((a, b) => b.hours - a.hours);
  }, [data]);

  const stats = useMemo(() => {
    const unique = roster.length;
    const repeat = roster.filter((volunteer) => volunteer.events >= 2).length;
    const totalHours = roster.reduce((sum, volunteer) => sum + volunteer.hours, 0);
    return {
      unique,
      repeatRate: unique ? Math.round((repeat / unique) * 100) : 0,
      avgHours: unique ? Math.round(totalHours / unique) : 0,
    };
  }, [roster]);

  return (
    <div>
      <PageHeader
        title="Volunteers"
        description="Everyone who has shown up for your organisation, in one roster."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Unique volunteers" value={formatNumber(stats.unique)} icon={Users} loading={isLoading} />
            <StatCard
              label="Repeat volunteers"
              value={formatPercent(stats.repeatRate)}
              icon={Repeat}
              loading={isLoading}
            />
            <StatCard label="Avg hours each" value={formatHours(stats.avgHours)} icon={Clock} loading={isLoading} />
          </div>

          <DataTable
            columns={columns}
            data={roster}
            loading={isLoading}
            searchPlaceholder="Search volunteers…"
            emptyState={{
              icon: Users,
              title: 'No volunteers yet',
              description: 'Volunteers appear here once you mark attendance for your events.',
            }}
          />
        </>
      )}
    </div>
  );
}

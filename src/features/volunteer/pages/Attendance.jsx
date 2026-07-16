import { useNavigate } from 'react-router';
import { CalendarSearch, Clock, Percent, UserCheck } from 'lucide-react';
import { formatDate, formatTime } from '@/lib/date';
import { formatHours, formatNumber, formatPercent } from '@/lib/format';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useAttendanceList } from '@/hooks/queries/useAttendance';
import { StatusBadge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatCard } from '@/components/shared/StatCard';

const columns = [
  {
    accessorKey: 'eventTitle',
    header: 'Event',
    cell: (info) => <span className="font-medium text-text">{info.getValue()}</span>,
  },
  {
    accessorKey: 'eventDate',
    header: 'Date',
    cell: (info) => <span className="whitespace-nowrap text-muted">{formatDate(info.getValue())}</span>,
  },
  {
    accessorKey: 'checkIn',
    header: 'Check-in',
    cell: (info) => <span className="stat-figure whitespace-nowrap text-muted">{formatTime(info.getValue())}</span>,
  },
  {
    accessorKey: 'checkOut',
    header: 'Check-out',
    cell: (info) => <span className="stat-figure whitespace-nowrap text-muted">{formatTime(info.getValue())}</span>,
  },
  {
    accessorKey: 'hours',
    header: 'Hours',
    cell: (info) => <span className="stat-figure font-semibold text-text">{info.getValue()}</span>,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue()} />,
  },
];

export default function Attendance() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useAttendanceList({ volunteerId: profileId });

  const rows = data ?? [];
  const totalHours = rows.reduce((sum, row) => sum + (row.hours ?? 0), 0);
  const presentCount = rows.filter((row) => row.status === 'present').length;
  const attendanceRate = rows.length
    ? Math.round((rows.filter((row) => row.status !== 'absent').length / rows.length) * 100)
    : 100;

  return (
    <div>
      <PageHeader
        title="Attendance"
        description="Your check-in history across events, with the hours you've clocked."
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Total hours" value={formatHours(totalHours)} icon={Clock} loading={isLoading} />
            <StatCard label="Sessions present" value={formatNumber(presentCount)} icon={UserCheck} loading={isLoading} />
            <StatCard
              label="Attendance rate"
              value={formatPercent(attendanceRate)}
              icon={Percent}
              loading={isLoading}
            />
          </div>

          <DataTable
            columns={columns}
            data={rows}
            loading={isLoading}
            searchPlaceholder="Search events…"
            exportFilename="my-attendance.csv"
            emptyState={{
              icon: CalendarSearch,
              title: 'No attendance recorded yet',
              description: 'Once you attend an event, your check-ins and hours will appear here.',
              actionLabel: 'Browse events',
              onAction: () => navigate(PATHS.volunteer.events),
            }}
          />
        </>
      )}
    </div>
  );
}

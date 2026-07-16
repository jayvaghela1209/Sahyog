import { useEffect, useMemo, useState } from 'react';
import { CalendarSearch, ClipboardCheck, Clock, Save, UserCheck, Users } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { formatNumber, formatPercent } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useApplicationsList } from '@/hooks/queries/useApplications';
import { useAttendanceList, useBulkMarkAttendance } from '@/hooks/queries/useAttendance';
import { useEventsList } from '@/hooks/queries/useEvents';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Combobox } from '@/components/ui/Combobox';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';

const ATTENDANCE_OPTIONS = [
  { value: 'present', label: 'Present' },
  { value: 'partial', label: 'Partial' },
  { value: 'absent', label: 'Absent' },
];

/** Roster editor for one event — keyed by event id so state resets on switch. */
function RosterEditor({ event }) {
  const { user } = useAuth();
  const applications = useApplicationsList({ eventId: event.id });
  const attendance = useAttendanceList({ eventId: event.id });
  const bulkMark = useBulkMarkAttendance();
  const [entries, setEntries] = useState({});

  const roster = useMemo(
    () => (applications.data ?? []).filter((a) => ['accepted', 'completed'].includes(a.status)),
    [applications.data]
  );

  useEffect(() => {
    if (!attendance.data) return;
    setEntries((prev) => {
      const next = {};
      roster.forEach((application) => {
        const existing = attendance.data.find((row) => row.volunteerId === application.volunteerId);
        next[application.volunteerId] =
          prev[application.volunteerId] ??
          (existing
            ? { status: existing.status, hours: existing.hours }
            : { status: 'present', hours: event.hoursAwarded });
      });
      return next;
    });
  }, [attendance.data, roster, event.hoursAwarded]);

  if (applications.isError) return <ErrorState compact onRetry={applications.refetch} />;
  if (attendance.isError) return <ErrorState compact onRetry={attendance.refetch} />;
  if (applications.isLoading || attendance.isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }
  if (roster.length === 0) {
    return (
      <EmptyState
        compact
        icon={Users}
        title="No accepted volunteers"
        description="Only volunteers you accepted for this event appear on the roster."
      />
    );
  }

  function setStatusFor(volunteerId, status) {
    setEntries((prev) => {
      const current = prev[volunteerId] ?? { status: 'present', hours: event.hoursAwarded };
      const hours =
        status === 'absent'
          ? 0
          : status === 'present'
            ? event.hoursAwarded
            : current.hours > 0
              ? current.hours
              : Math.max(1, Math.round(event.hoursAwarded / 2));
      return { ...prev, [volunteerId]: { status, hours } };
    });
  }

  function setHoursFor(volunteerId, hours) {
    setEntries((prev) => ({
      ...prev,
      [volunteerId]: { ...(prev[volunteerId] ?? { status: 'partial' }), hours },
    }));
  }

  function saveAll() {
    bulkMark.mutate({
      eventId: event.id,
      entries: roster.map((application) => {
        const entry = entries[application.volunteerId] ?? { status: 'present', hours: event.hoursAwarded };
        return {
          volunteerId: application.volunteerId,
          status: entry.status,
          hours: Math.max(0, Math.min(event.hoursAwarded, Number(entry.hours) || 0)),
        };
      }),
      markedBy: user.id,
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {roster.length} volunteer{roster.length > 1 ? 's' : ''} · up to {event.hoursAwarded} hrs each
        </p>
        <Button size="sm" onClick={saveAll} loading={bulkMark.isPending}>
          <Save className="size-4" aria-hidden />
          Save all
        </Button>
      </div>
      <ul className="divide-y divide-border rounded-table border border-border bg-surface">
        {roster.map((application) => {
          const entry = entries[application.volunteerId] ?? { status: 'present', hours: event.hoursAwarded };
          return (
            <li key={application.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
              <Avatar name={application.volunteerName} seed={application.volunteerId} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text">{application.volunteerName}</p>
                <p className="truncate text-xs text-muted">{application.volunteerCity}</p>
              </div>
              <SegmentedControl
                ariaLabel={`Attendance for ${application.volunteerName}`}
                options={ATTENDANCE_OPTIONS}
                value={entry.status}
                onValueChange={(value) => setStatusFor(application.volunteerId, value)}
              />
              <div className="flex items-center gap-1.5">
                <Input
                  type="number"
                  min={0}
                  max={event.hoursAwarded}
                  value={entry.hours}
                  disabled={entry.status !== 'partial'}
                  onChange={(e) => setHoursFor(application.volunteerId, e.target.value)}
                  aria-label={`Hours for ${application.volunteerName}`}
                  className="h-8.5 w-18 text-center"
                />
                <span className="text-xs text-faint">hrs</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Attendance() {
  const { profileId } = useAuth();
  const [eventId, setEventId] = useState(null);
  const overall = useAttendanceList({ ngoId: profileId });
  const events = useEventsList({ ngoId: profileId });

  const eligibleEvents = useMemo(
    () => (events.data ?? []).filter((event) => ['completed', 'closed'].includes(event.status)),
    [events.data]
  );
  const selectedEvent = eligibleEvents.find((event) => event.id === eventId) ?? null;

  const stats = useMemo(() => {
    const rows = overall.data ?? [];
    const attended = rows.filter((row) => row.status !== 'absent').length;
    return {
      sessions: rows.length,
      hours: rows.reduce((sum, row) => sum + row.hours, 0),
      presentRate: rows.length ? Math.round((attended / rows.length) * 100) : 0,
    };
  }, [overall.data]);

  const eventOptions = eligibleEvents.map((event) => ({
    value: event.id,
    label: event.title,
    hint: formatDate(event.startsAt),
  }));

  return (
    <div>
      <PageHeader
        title="Attendance"
        description="Mark who showed up and how many hours they contributed."
      />

      {overall.isError ? (
        <ErrorState compact onRetry={overall.refetch} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Sessions marked"
            value={formatNumber(stats.sessions)}
            icon={ClipboardCheck}
            loading={overall.isLoading}
          />
          <StatCard
            label="Hours facilitated"
            value={formatNumber(stats.hours)}
            icon={Clock}
            loading={overall.isLoading}
          />
          <StatCard
            label="Present rate"
            value={formatPercent(stats.presentRate)}
            icon={UserCheck}
            loading={overall.isLoading}
          />
        </div>
      )}

      <Card className="mt-6">
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Mark attendance</CardTitle>
            <CardDescription>Pick a closed or completed event to load its roster.</CardDescription>
          </div>
          <Combobox
            className="sm:w-80"
            value={eventId}
            onValueChange={setEventId}
            options={eventOptions}
            placeholder="Select an event…"
            searchPlaceholder="Search events…"
          />
        </CardHeader>
        <CardContent className="pt-5">
          {events.isError ? (
            <ErrorState compact onRetry={events.refetch} />
          ) : events.isLoading ? (
            <Skeleton className="h-40 w-full" />
          ) : eligibleEvents.length === 0 ? (
            <EmptyState
              compact
              icon={CalendarSearch}
              title="No events ready for attendance"
              description="Attendance can be marked once an event is closed or completed."
            />
          ) : !selectedEvent ? (
            <EmptyState
              compact
              icon={CalendarSearch}
              title="Pick an event"
              description="Choose an event above to load its volunteer roster."
            />
          ) : (
            <RosterEditor key={selectedEvent.id} event={selectedEvent} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

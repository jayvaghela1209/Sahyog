import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { motion } from 'framer-motion';
import {
  Award,
  Ban,
  Building2,
  CalendarDays,
  Clock,
  Globe,
  Lock,
  MapPin,
  PencilLine,
  Send,
  UserCheck,
  Users,
} from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { formatDateRange, formatTime } from '@/lib/date';
import { formatHours, titleCase } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useEvent, useSetEventStatus, useUpdateEvent } from '@/hooks/queries/useEvents';
import { useApplicationsList } from '@/hooks/queries/useApplications';
import { useAttendanceList, useBulkMarkAttendance } from '@/hooks/queries/useAttendance';
import { useCertificatesList, useIssueCertificate } from '@/hooks/queries/useCertificates';
import { Avatar, gradientFor } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Dialog, DialogBody, DialogContent, DialogHeader } from '@/components/ui/Dialog';
import { ProgressBar } from '@/components/ui/Progress';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Separator } from '@/components/ui/Separator';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { Tabs, TabsContent, TabsList } from '@/components/ui/Tabs';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { ApplicationsTable } from '../components/ApplicationsTable';
import { EventForm, eventToFormValues } from '../components/EventForm';

const ATTENDANCE_OPTIONS = [
  { value: 'present', label: 'Present' },
  { value: 'partial', label: 'Partial' },
  { value: 'absent', label: 'Absent' },
];

function MetaItem({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-2">
        <Icon className="size-4 text-muted" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-faint">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-text">{children}</p>
      </div>
    </div>
  );
}

/** Attendance marking + certificate issuing — only rendered for closed/completed events. */
function AttendanceMarking({ event, applications, applicationsLoading }) {
  const { user, profileId } = useAuth();
  const attendance = useAttendanceList({ eventId: event.id });
  const certificates = useCertificatesList({ ngoId: profileId });
  const bulkMark = useBulkMarkAttendance();
  const issueCertificate = useIssueCertificate();
  const [marks, setMarks] = useState({});

  const roster = useMemo(
    () => (applications ?? []).filter((a) => ['accepted', 'completed'].includes(a.status)),
    [applications]
  );

  useEffect(() => {
    if (!attendance.data) return;
    setMarks((prev) => {
      const next = {};
      roster.forEach((application) => {
        const existing = attendance.data.find((r) => r.volunteerId === application.volunteerId);
        next[application.volunteerId] = prev[application.volunteerId] ?? existing?.status ?? 'present';
      });
      return next;
    });
  }, [attendance.data, roster]);

  if (applicationsLoading || attendance.isLoading) {
    return (
      <div className="space-y-3 pt-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }
  if (attendance.isError) return <ErrorState compact onRetry={attendance.refetch} />;
  if (roster.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No accepted volunteers"
        description="Only accepted volunteers appear on the attendance roster."
      />
    );
  }

  function save() {
    bulkMark.mutate({
      eventId: event.id,
      entries: roster.map((application) => ({
        volunteerId: application.volunteerId,
        status: marks[application.volunteerId] ?? 'present',
      })),
      markedBy: user.id,
    });
  }

  return (
    <div className="pt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {roster.length} volunteer{roster.length > 1 ? 's' : ''} on the roster · {formatHours(event.hoursAwarded)}{' '}
          awarded when present
        </p>
        <Button size="sm" onClick={save} loading={bulkMark.isPending}>
          <UserCheck className="size-4" aria-hidden />
          Save attendance
        </Button>
      </div>
      <ul className="divide-y divide-border rounded-table border border-border bg-surface">
        {roster.map((application) => {
          const mark = marks[application.volunteerId] ?? 'present';
          const certificate = (certificates.data ?? []).find(
            (c) => c.eventId === event.id && c.volunteerId === application.volunteerId
          );
          const canIssue = ['present', 'partial'].includes(mark);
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
                value={mark}
                onValueChange={(value) =>
                  setMarks((prev) => ({ ...prev, [application.volunteerId]: value }))
                }
              />
              {canIssue && (
                <Button
                  size="xs"
                  variant="secondary"
                  disabled={Boolean(certificate) || issueCertificate.isPending}
                  onClick={() =>
                    issueCertificate.mutate({ eventId: event.id, volunteerId: application.volunteerId })
                  }
                >
                  <Award className="size-3.5" aria-hidden />
                  {certificate ? 'Certificate issued' : 'Issue certificate'}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function DetailsTab({ event }) {
  const [editOpen, setEditOpen] = useState(false);
  const updateEvent = useUpdateEvent();

  async function handleUpdate(payload) {
    try {
      await updateEvent.mutateAsync({ id: event.id, ...payload });
      setEditOpen(false);
    } catch {
      // error toast handled by the mutation wrapper
    }
  }

  return (
    <div className="pt-5">
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>About this event</CardTitle>
          <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
            <PencilLine className="size-4" aria-hidden />
            Edit
          </Button>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted">{event.description}</p>
          <Separator className="my-5" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-faint">Skills needed</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(event.skillsNeeded ?? []).length ? (
                  event.skillsNeeded.map((skill) => (
                    <Badge key={skill} tone="primary">
                      {skill}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-faint">No specific skills required</span>
                )}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-faint">Venue</p>
              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-text">
                <MapPin className="size-4 text-muted" aria-hidden />
                {event.mode === 'remote' ? 'Remote — join from anywhere' : `${event.venue}, ${event.city}`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent size="lg">
          <DialogHeader title="Edit event" description="Update the core details of this event." />
          <DialogBody className="pb-6">
            <EventForm
              defaultValues={eventToFormValues(event)}
              onSubmit={handleUpdate}
              onCancel={() => setEditOpen(false)}
              busy={updateEvent.isPending}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function EventDetail() {
  const { id } = useParams();
  const { data: event, isLoading, isError, refetch } = useEvent(id);
  const applications = useApplicationsList({ eventId: id }, { enabled: Boolean(id) });
  const setEventStatus = useSetEventStatus();

  const breadcrumbs = [{ label: 'Events', to: PATHS.ngo.events }, { label: event?.title ?? 'Event' }];
  const attendanceReady = event && ['closed', 'completed'].includes(event.status);

  if (isError) {
    return (
      <div>
        <PageHeader title="Event" breadcrumbs={breadcrumbs} />
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  if (isLoading || !event) {
    return (
      <div>
        <PageHeader title="Loading event…" breadcrumbs={breadcrumbs} />
        <Card className="overflow-hidden">
          <Skeleton className="h-24 w-full rounded-none" />
          <CardContent>
            <SkeletonText lines={4} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={event.title}
        breadcrumbs={breadcrumbs}
        actions={
          <>
            {event.status === 'draft' && (
              <Button
                loading={setEventStatus.isPending}
                onClick={() => setEventStatus.mutate({ id: event.id, status: 'open' })}
              >
                <Send className="size-4" aria-hidden />
                Publish
              </Button>
            )}
            {event.status === 'open' && (
              <Button
                variant="secondary"
                loading={setEventStatus.isPending}
                onClick={() => setEventStatus.mutate({ id: event.id, status: 'closed' })}
              >
                <Lock className="size-4" aria-hidden />
                Close applications
              </Button>
            )}
            {['open', 'closed'].includes(event.status) && (
              <Button
                variant="danger-soft"
                disabled={setEventStatus.isPending}
                onClick={() => setEventStatus.mutate({ id: event.id, status: 'cancelled' })}
              >
                <Ban className="size-4" aria-hidden />
                Cancel event
              </Button>
            )}
          </>
        }
      />

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <Card className="overflow-hidden">
          <div className="h-24 w-full" style={{ background: gradientFor(event.id) }} aria-hidden />
          <CardContent>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{event.category}</Badge>
              <Badge tone="outline">{event.cause}</Badge>
              <StatusBadge status={event.status} />
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <MetaItem icon={CalendarDays} label="Date">
                {formatDateRange(event.startsAt, event.endsAt)}
              </MetaItem>
              <MetaItem icon={Clock} label="Time & hours">
                {formatTime(event.startsAt)} · {formatHours(event.hoursAwarded)}
              </MetaItem>
              <MetaItem icon={event.mode === 'remote' ? Globe : Building2} label="Mode & venue">
                {event.mode === 'remote' ? 'Remote' : `${titleCase(event.mode)} · ${event.venue}, ${event.city}`}
              </MetaItem>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-2">
                  <Users className="size-4 text-muted" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-faint">Capacity</p>
                  <p className="mt-0.5 stat-figure text-sm font-medium text-text">
                    {event.acceptedCount}/{event.capacity} confirmed
                  </p>
                  <ProgressBar size="sm" className="mt-1.5" value={event.acceptedCount} max={event.capacity} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Tabs defaultValue="applicants" className="mt-6">
        <TabsList
          variant="line"
          items={[
            { value: 'applicants', label: 'Applicants', icon: Users, count: applications.data?.length },
            { value: 'attendance', label: 'Attendance', icon: UserCheck },
            { value: 'details', label: 'Details', icon: PencilLine },
          ]}
        />

        <TabsContent value="applicants">
          <div className="pt-5">
            {applications.isError ? (
              <ErrorState compact onRetry={applications.refetch} />
            ) : (
              <ApplicationsTable
                data={applications.data ?? []}
                loading={applications.isLoading}
                emptyState={{
                  title: 'No applicants yet',
                  description:
                    event.status === 'draft'
                      ? 'Publish this event so volunteers can find and apply to it.'
                      : 'Volunteers who apply to this event will show up here.',
                }}
              />
            )}
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          {attendanceReady ? (
            <AttendanceMarking
              event={event}
              applications={applications.data}
              applicationsLoading={applications.isLoading}
            />
          ) : (
            <EmptyState
              icon={UserCheck}
              title="Attendance not open yet"
              description="Attendance opens once the event is completed."
            />
          )}
        </TabsContent>

        <TabsContent value="details">
          <DetailsTab event={event} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

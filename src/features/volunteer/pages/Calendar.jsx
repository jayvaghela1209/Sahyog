import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { dayjs, formatDate } from '@/lib/date';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useApplicationsList } from '@/hooks/queries/useApplications';
import { StatusBadge } from '@/components/ui/Badge';
import { Calendar as CalendarGrid } from '@/components/ui/Calendar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';

export default function Calendar() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useApplicationsList({ volunteerId: profileId });
  const [selected, setSelected] = useState(() => dayjs().format('YYYY-MM-DD'));

  const scheduled = useMemo(
    () =>
      (data ?? []).filter(
        (application) => ['accepted', 'pending'].includes(application.status) && application.event
      ),
    [data]
  );

  const markers = useMemo(() => {
    const map = {};
    scheduled.forEach((application) => {
      const key = dayjs(application.event.startsAt).format('YYYY-MM-DD');
      map[key] = { count: (map[key]?.count ?? 0) + 1 };
    });
    return map;
  }, [scheduled]);

  const dayEvents = scheduled
    .filter((application) => dayjs(application.event.startsAt).isSame(selected, 'day'))
    .sort((a, b) => new Date(a.event.startsAt) - new Date(b.event.startsAt));

  return (
    <div>
      <PageHeader
        title="My calendar"
        description="Your accepted and pending events at a glance — pick a day to see the details."
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-5 w-36" />
                  <div className="grid grid-cols-7 gap-1.5">
                    {Array.from({ length: 35 }).map((_, i) => (
                      <Skeleton key={i} className="aspect-square" />
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <CalendarGrid value={selected} onSelect={setSelected} markers={markers} />
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-[13px] text-muted">
                    <span className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                      Day with scheduled events
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="size-4 rounded-md bg-primary" aria-hidden />
                      Selected day
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>{formatDate(selected)}</CardTitle>
            </CardHeader>
            {isLoading ? (
              <div className="space-y-4 p-5 sm:p-6">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3.5 w-1/3" />
                  </div>
                ))}
              </div>
            ) : dayEvents.length === 0 ? (
              <EmptyState
                compact
                icon={CalendarDays}
                title="Nothing on this day"
                description="Days with a dot have scheduled events — or find something new to join."
                actionLabel="Browse events"
                onAction={() => navigate(PATHS.volunteer.events)}
              />
            ) : (
              <ul className="divide-y divide-border pb-2">
                {dayEvents.map((application, index) => {
                  const event = application.event;
                  return (
                    <motion.li
                      key={application.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(index * 0.05, 0.25) }}
                      className="flex items-start gap-4 px-5 py-4 sm:px-6"
                    >
                      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
                        <Clock className="size-4 text-primary" aria-hidden />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={PATHS.volunteer.eventDetail(event.id)}
                          className="block truncate text-sm font-semibold text-text transition-colors hover:text-primary"
                        >
                          {event.title}
                        </Link>
                        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
                          <span className="stat-figure">{dayjs(event.startsAt).format('h:mm A')}</span>
                          <span className="flex items-center gap-1.5">
                            <MapPin className="size-3.5 text-faint" aria-hidden />
                            {event.mode === 'remote' ? 'Remote' : event.venue}
                          </span>
                        </p>
                      </div>
                      <StatusBadge status={application.status} className="shrink-0" />
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

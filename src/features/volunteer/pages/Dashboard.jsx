import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  Award,
  CalendarCheck2,
  CalendarDays,
  Clock,
  MapPin,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { dayjs } from '@/lib/date';
import { formatCompact, formatHours, formatNumber } from '@/lib/format';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useApplicationsList } from '@/hooks/queries/useApplications';
import { useEventsList } from '@/hooks/queries/useEvents';
import { useLeaderboard, useVolunteer, useVolunteerStats } from '@/hooks/queries/useVolunteers';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { EventCard, EventCardSkeleton } from '../components/EventCard';

const POINTS_PER_LEVEL = 400;

function greetingForHour(hour) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function UpcomingRow({ application }) {
  const event = application.event;
  const starts = dayjs(event.startsAt);
  return (
    <li className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-surface-2/60 sm:px-6">
      <div className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-primary-soft py-1.5">
        <span className="stat-figure text-lg font-bold leading-tight text-primary">{starts.format('D')}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-primary/80">
          {starts.format('MMM')}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <Link
          to={PATHS.volunteer.eventDetail(event.id)}
          className="block truncate text-sm font-semibold text-text transition-colors hover:text-primary"
        >
          {event.title}
        </Link>
        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted">
          <MapPin className="size-3.5 shrink-0 text-faint" aria-hidden />
          <span className="truncate">
            {event.mode === 'remote' ? 'Remote' : event.city} · {starts.format('h:mm A')}
          </span>
        </p>
      </div>
      <StatusBadge status={application.status} className="shrink-0" />
    </li>
  );
}

export default function Dashboard() {
  const { user, profileId } = useAuth();
  const navigate = useNavigate();

  const statsQuery = useVolunteerStats(profileId);
  const volunteerQuery = useVolunteer(profileId);
  const applicationsQuery = useApplicationsList({ volunteerId: profileId });
  const eventsQuery = useEventsList({ upcoming: true });
  const leaderboardQuery = useLeaderboard(5);

  const stats = statsQuery.data;
  const volunteer = volunteerQuery.data;
  const applications = applicationsQuery.data ?? [];

  const upcoming = applications
    .filter(
      (application) =>
        ['accepted', 'pending'].includes(application.status) &&
        application.event &&
        dayjs(application.event.startsAt).isAfter(dayjs())
    )
    .sort((a, b) => new Date(a.event.startsAt) - new Date(b.event.startsAt))
    .slice(0, 5);

  const appliedEventIds = new Set(applications.map((application) => application.eventId));
  const causeSet = new Set(volunteer?.causes ?? []);
  const openEvents = (eventsQuery.data ?? []).filter((event) => !appliedEventIds.has(event.id));
  const matched = openEvents.filter((event) => causeSet.has(event.cause));
  const recommended = (matched.length > 0 ? matched : openEvents).slice(0, 3);

  const level = stats?.level ?? 1;
  const nextLevelPoints = level * POINTS_PER_LEVEL;
  const points = stats?.points ?? 0;

  return (
    <div>
      <PageHeader
        title={`${greetingForHour(dayjs().hour())}, ${user?.name?.split(' ')[0] ?? 'there'}`}
        description="Here's a snapshot of your volunteering journey and what's coming up."
        actions={
          <Button asChild>
            <Link to={PATHS.volunteer.events}>
              <Sparkles className="size-4" aria-hidden />
              Browse events
            </Link>
          </Button>
        }
      />

      {statsQuery.isError ? (
        <ErrorState compact onRetry={statsQuery.refetch} className="mb-6 rounded-card border border-border bg-surface" />
      ) : (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total hours"
            value={formatHours(stats?.totalHours)}
            icon={Clock}
            loading={statsQuery.isLoading}
          />
          <StatCard
            label="Events completed"
            value={formatNumber(stats?.eventsCompleted)}
            icon={CalendarCheck2}
            loading={statsQuery.isLoading}
          />
          <StatCard
            label="Certificates"
            value={formatNumber(stats?.certificates)}
            icon={Award}
            loading={statsQuery.isLoading}
          />
          <StatCard
            label="Rank"
            value={`#${stats?.rank ?? '—'} · ${formatCompact(points)} pts`}
            icon={Trophy}
            loading={statsQuery.isLoading}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Upcoming events</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary" asChild>
                <Link to={PATHS.volunteer.calendar}>View calendar</Link>
              </Button>
            </CardHeader>
            {applicationsQuery.isError ? (
              <ErrorState compact onRetry={applicationsQuery.refetch} />
            ) : applicationsQuery.isLoading ? (
              <div className="space-y-4 p-5 sm:p-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="size-12 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : upcoming.length === 0 ? (
              <EmptyState
                compact
                icon={CalendarDays}
                title="Nothing scheduled yet"
                description="Apply to an event and it will show up here once you're in."
                actionLabel="Browse events"
                onAction={() => navigate(PATHS.volunteer.events)}
              />
            ) : (
              <ul className="divide-y divide-border pb-2">
                {upcoming.map((application) => (
                  <UpcomingRow key={application.id} application={application} />
                ))}
              </ul>
            )}
          </Card>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Recommended for you</h2>
              <Button variant="ghost" size="sm" className="text-primary" asChild>
                <Link to={PATHS.volunteer.events}>See all</Link>
              </Button>
            </div>
            {eventsQuery.isError ? (
              <ErrorState compact onRetry={eventsQuery.refetch} className="rounded-card border border-border bg-surface" />
            ) : eventsQuery.isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <EventCardSkeleton key={i} />
                ))}
              </div>
            ) : recommended.length === 0 ? (
              <Card>
                <EmptyState
                  compact
                  icon={Sparkles}
                  title="No recommendations right now"
                  description="New events matching your causes will appear here."
                  actionLabel="Browse all events"
                  onAction={() => navigate(PATHS.volunteer.events)}
                />
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {recommended.map((event, index) => (
                  <EventCard key={event.id} event={event} index={index} />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Level progress</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {statsQuery.isLoading ? (
                <div className="flex flex-col items-center gap-4">
                  <Skeleton className="size-28 rounded-full" />
                  <Skeleton className="h-3.5 w-40" />
                </div>
              ) : (
                <>
                  <div className="flex flex-col items-center">
                    <ProgressRing value={points} max={nextLevelPoints} size={124} strokeWidth={9} tone="accent">
                      <div className="text-center">
                        <p className="stat-figure text-xl font-bold leading-none text-text">Lv {level}</p>
                        <p className="mt-1 text-[11px] text-muted">
                          {Math.min(100, Math.round((points / nextLevelPoints) * 100))}%
                        </p>
                      </div>
                    </ProgressRing>
                    <p className="mt-3 text-[13px] text-muted">
                      <span className="stat-figure font-semibold text-text">{formatNumber(points)}</span> /{' '}
                      {formatNumber(nextLevelPoints)} points to level {level + 1}
                    </p>
                  </div>
                  {(stats?.badges ?? []).length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-border pt-4">
                      {stats.badges.map((badge) => (
                        <li key={badge} className="flex items-center gap-2.5 text-[13px] font-medium text-text">
                          <span className="flex size-7 items-center justify-center rounded-lg bg-accent-soft">
                            <Award className="size-3.5 text-accent" aria-hidden />
                          </span>
                          {badge}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>Leaderboard</CardTitle>
              <Button variant="ghost" size="sm" className="text-primary" asChild>
                <Link to={PATHS.volunteer.leaderboard}>View all</Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-4">
              {leaderboardQuery.isError ? (
                <ErrorState compact onRetry={leaderboardQuery.refetch} />
              ) : leaderboardQuery.isLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="size-8 rounded-full" />
                      <Skeleton className="h-3.5 flex-1" />
                      <Skeleton className="h-3.5 w-10" />
                    </div>
                  ))}
                </div>
              ) : (
                <motion.ul
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                  className="space-y-1"
                >
                  {(leaderboardQuery.data ?? []).map((row) => {
                    const isYou = row.id === profileId;
                    return (
                      <motion.li
                        key={row.id}
                        variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0 } }}
                        transition={{ duration: 0.25 }}
                        className={cn(
                          'flex items-center gap-3 rounded-xl px-2.5 py-2',
                          isYou && 'bg-primary-soft/50'
                        )}
                      >
                        <span className="stat-figure w-5 shrink-0 text-center text-[13px] font-bold text-muted">
                          {row.rank}
                        </span>
                        <Avatar name={row.name} seed={row.id} size="sm" />
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-text">
                          {row.name}
                          {isYou && (
                            <Badge tone="primary" className="ml-2">
                              You
                            </Badge>
                          )}
                        </span>
                        <span className="stat-figure shrink-0 text-[13px] font-semibold text-text">
                          {formatCompact(row.points)} pts
                        </span>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

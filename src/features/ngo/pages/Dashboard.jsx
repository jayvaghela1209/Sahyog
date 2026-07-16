import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  Clock,
  HandCoins,
  Inbox,
  MessageSquare,
  Plus,
  ShieldAlert,
  Star,
  Users,
  X,
} from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { dayjs, fromNow } from '@/lib/date';
import { formatINRCompact, formatNumber, truncate } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useNgo, useNgoStats } from '@/hooks/queries/useNgos';
import { useNgoAnalytics } from '@/hooks/queries/useAnalytics';
import { useApplicationsList, useDecideApplication } from '@/hooks/queries/useApplications';
import { useEventsList } from '@/hooks/queries/useEvents';
import { useReviewsList } from '@/hooks/queries/useReviews';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Rating } from '@/components/ui/Rating';
import { Skeleton } from '@/components/ui/Skeleton';
import { AreaChart } from '@/components/charts/AreaChart';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';

function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SectionCard({ title, viewAllTo, children, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay }}>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>{title}</CardTitle>
          {viewAllTo && (
            <Button variant="link" size="sm" asChild>
              <Link to={viewAllTo}>View all</Link>
            </Button>
          )}
        </CardHeader>
        <CardContent className="pt-4">{children}</CardContent>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const { profileId } = useAuth();
  const stats = useNgoStats(profileId);
  const ngo = useNgo(profileId);
  const pending = useApplicationsList({ ngoId: profileId, status: 'pending' });
  const openEvents = useEventsList({ ngoId: profileId, status: 'open' });
  const analytics = useNgoAnalytics(profileId);
  const reviews = useReviewsList({ ngoId: profileId });
  const decide = useDecideApplication();

  const statTiles = [
    { label: 'Open events', value: formatNumber(stats.data?.openEvents), icon: CalendarDays },
    { label: 'Pending applications', value: formatNumber(stats.data?.pendingApplications), icon: ClipboardList },
    { label: 'Volunteers engaged', value: formatNumber(stats.data?.volunteersEngaged), icon: Users },
    { label: 'Volunteer hours', value: formatNumber(stats.data?.volunteerHours), icon: Clock },
    { label: 'Donations received', value: formatINRCompact(stats.data?.donationsReceived), icon: HandCoins },
    { label: 'Rating', value: (stats.data?.rating ?? 0).toFixed(1), icon: Star },
  ];

  const upcoming = [...(openEvents.data ?? [])]
    .sort((a, b) => (a.startsAt > b.startsAt ? 1 : -1))
    .slice(0, 5);
  const pendingRows = (pending.data ?? []).slice(0, 6);
  const recentReviews = (reviews.data ?? []).slice(0, 3);
  const verification = ngo.data?.verification;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="What's happening across your programs today."
        actions={
          <Button asChild>
            <Link to={PATHS.ngo.postRequirement}>
              <Plus className="size-4" aria-hidden />
              Post requirement
            </Link>
          </Button>
        }
      />

      {stats.isError ? (
        <ErrorState compact onRetry={stats.refetch} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {statTiles.map((tile) => (
            <StatCard key={tile.label} loading={stats.isLoading} {...tile} />
          ))}
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-2">
        {/* LEFT column */}
        <div className="space-y-6">
          <SectionCard title="Pending applications" viewAllTo={PATHS.ngo.applicants} delay={0.05}>
            {pending.isError ? (
              <ErrorState compact onRetry={pending.refetch} />
            ) : pending.isLoading ? (
              <ListSkeleton rows={5} />
            ) : pendingRows.length === 0 ? (
              <EmptyState
                compact
                icon={Inbox}
                title="All caught up"
                description="No applications are waiting for a decision."
              />
            ) : (
              <ul className="divide-y divide-border">
                {pendingRows.map((application) => (
                  <li key={application.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar name={application.volunteerName} seed={application.volunteerId} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-text">{application.volunteerName}</p>
                      <p className="truncate text-xs text-muted">
                        {application.event?.title} · {fromNow(application.appliedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="soft"
                        className="bg-success-soft text-success"
                        disabled={decide.isPending}
                        onClick={() => decide.mutate({ id: application.id, status: 'accepted', decidedBy: profileId })}
                      >
                        <Check className="size-3.5" aria-hidden />
                        Accept
                      </Button>
                      <Button
                        size="xs"
                        variant="ghost"
                        className="text-danger hover:bg-danger-soft hover:text-danger"
                        disabled={decide.isPending}
                        onClick={() => decide.mutate({ id: application.id, status: 'rejected', decidedBy: profileId })}
                      >
                        <X className="size-3.5" aria-hidden />
                        Reject
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Upcoming events" viewAllTo={PATHS.ngo.events} delay={0.1}>
            {openEvents.isError ? (
              <ErrorState compact onRetry={openEvents.refetch} />
            ) : openEvents.isLoading ? (
              <ListSkeleton rows={4} />
            ) : upcoming.length === 0 ? (
              <EmptyState
                compact
                icon={CalendarDays}
                title="No open events"
                description="Publish a requirement to start receiving applications."
              />
            ) : (
              <ul className="divide-y divide-border">
                {upcoming.map((event) => (
                  <li key={event.id}>
                    <Link
                      to={PATHS.ngo.eventDetail(event.id)}
                      className="group flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-primary-soft py-1.5">
                        <span className="stat-figure text-base font-bold leading-tight text-primary">
                          {dayjs(event.startsAt).format('D')}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                          {dayjs(event.startsAt).format('MMM')}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-text group-hover:text-primary">
                          {event.title}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {event.applicantsCount} applied · {event.acceptedCount}/{event.capacity} confirmed
                        </span>
                      </span>
                      <ChevronRight
                        className="size-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>

        {/* RIGHT column */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.08 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Applications trend</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {analytics.isError ? (
                  <ErrorState compact onRetry={analytics.refetch} />
                ) : analytics.isLoading ? (
                  <Skeleton className="h-56 w-full" />
                ) : (
                  <AreaChart
                    data={analytics.data?.monthly ?? []}
                    xKey="month"
                    series={[{ key: 'applications', name: 'Applications' }]}
                    height={224}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>

          <SectionCard title="Recent reviews" viewAllTo={PATHS.ngo.reviews} delay={0.12}>
            {reviews.isError ? (
              <ErrorState compact onRetry={reviews.refetch} />
            ) : reviews.isLoading ? (
              <ListSkeleton rows={3} />
            ) : recentReviews.length === 0 ? (
              <EmptyState
                compact
                icon={MessageSquare}
                title="No reviews yet"
                description="Volunteer reviews will appear here after your events complete."
              />
            ) : (
              <ul className="divide-y divide-border">
                {recentReviews.map((review) => (
                  <li key={review.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-medium text-text">{review.volunteerName}</span>
                      <Rating value={review.rating} />
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{truncate(review.text, 110)}</p>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          {verification && verification.status !== 'verified' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.15 }}
            >
              <Card className="border-warning/30">
                <CardContent className="flex flex-wrap items-center gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-warning-soft">
                    <ShieldAlert className="size-5 text-warning" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text">
                      {verification.status === 'pending' ? 'Verification in progress' : 'Your NGO is not verified yet'}
                    </p>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {verification.status === 'pending'
                        ? 'Your documents are being reviewed by our team.'
                        : 'Verified NGOs earn more trust and rank higher in volunteer search.'}
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" asChild>
                    <Link to={PATHS.ngo.verification}>
                      {verification.status === 'pending' ? 'View status' : 'Get verified'}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

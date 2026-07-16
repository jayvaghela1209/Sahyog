import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  Bookmark,
  CalendarDays,
  Clock,
  Globe,
  MapPin,
  Send,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDateRange, formatTime, fromNow } from '@/lib/date';
import { titleCase } from '@/lib/format';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useApplicationsList, useApply, useWithdrawApplication } from '@/hooks/queries/useApplications';
import { useEvent } from '@/hooks/queries/useEvents';
import { useReviewsList } from '@/hooks/queries/useReviews';
import { Avatar, gradientFor } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { ProgressBar } from '@/components/ui/Progress';
import { Rating } from '@/components/ui/Rating';
import { Separator } from '@/components/ui/Separator';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CopyButton } from '@/components/shared/CopyButton';
import { ErrorState } from '@/components/shared/ErrorState';
import { useBookmark } from '../components/useBookmark';

const applySchema = z.object({
  motivation: z
    .string()
    .min(20, 'Tell the NGO a little more — at least 20 characters.')
    .max(300, 'Keep it under 300 characters.'),
});

function MetaTile({ icon: Icon, label, children }) {
  return (
    <div className="rounded-xl bg-surface-2/70 p-3.5">
      <p className="flex items-center gap-1.5 text-xs font-medium text-faint">
        <Icon className="size-3.5" aria-hidden />
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-text">{children}</p>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card className="overflow-hidden">
          <Skeleton className="h-40 rounded-none" />
          <div className="space-y-4 p-6">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <div className="grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <SkeletonText lines={4} />
        </Card>
      </div>
      <div className="space-y-6">
        <Card className="space-y-3 p-6">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-10 w-full" />
        </Card>
        <Card className="space-y-3 p-6">
          <Skeleton className="h-12 w-full" />
          <SkeletonText lines={2} />
        </Card>
      </div>
    </div>
  );
}

export default function EventDetail() {
  const { id } = useParams();
  const { profileId } = useAuth();
  const { isBookmarked, toggle } = useBookmark();

  const { data: event, isLoading, isError, refetch } = useEvent(id);
  const applicationsQuery = useApplicationsList({ volunteerId: profileId });
  const reviewsQuery = useReviewsList({ ngoId: event?.ngoId });

  const apply = useApply();
  const withdraw = useWithdrawApplication();

  const [applyOpen, setApplyOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(applySchema), defaultValues: { motivation: '' } });

  const application = (applicationsQuery.data ?? []).find((row) => row.eventId === id);
  const bookmarked = isBookmarked('event', id);
  const reviews = (reviewsQuery.data ?? []).filter((review) => review.ngoId === event?.ngoId).slice(0, 2);
  const spotsLeft = event ? Math.max(0, event.capacity - event.acceptedCount) : 0;

  async function onApply(values) {
    await apply.mutateAsync({ eventId: id, volunteerId: profileId, motivation: values.motivation });
    reset();
    setApplyOpen(false);
  }

  return (
    <div>
      <PageHeader
        title="Event details"
        breadcrumbs={[
          { label: 'Events', to: PATHS.volunteer.events },
          { label: event?.title ?? 'Event' },
        ]}
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : isLoading || !event ? (
        <DetailSkeleton />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main column */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-6 lg:col-span-2"
          >
            <Card className="overflow-hidden">
              <div className="relative h-36 sm:h-44" style={{ background: gradientFor(event.id) }}>
                <div className="absolute bottom-4 left-5 flex flex-wrap items-center gap-2 sm:left-6">
                  <Badge className="bg-surface/90 text-text shadow-xs backdrop-blur-sm">{event.category}</Badge>
                  <StatusBadge status={event.status} className="bg-surface/90 shadow-xs backdrop-blur-sm" />
                </div>
              </div>
              <CardContent>
                <h2 className="text-xl font-extrabold leading-snug sm:text-2xl">{event.title}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                  <Link
                    to={PATHS.volunteer.ngoDetail(event.ngoId)}
                    className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
                  >
                    {event.ngoName}
                    {event.ngoVerified && <BadgeCheck className="size-4 text-info" aria-hidden />}
                  </Link>
                  <Rating value={event.ngoRating ?? 0} showValue />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <MetaTile icon={CalendarDays} label="Date">
                    {formatDateRange(event.startsAt, event.endsAt)}
                  </MetaTile>
                  <MetaTile icon={Clock} label="Time">
                    {formatTime(event.startsAt)} – {formatTime(event.endsAt)}
                  </MetaTile>
                  <MetaTile icon={MapPin} label="Venue">
                    {event.mode === 'remote' ? 'Online session' : `${event.venue}, ${event.city}`}
                  </MetaTile>
                  <MetaTile icon={Globe} label="Mode">
                    {titleCase(event.mode)}
                  </MetaTile>
                  <MetaTile icon={Award} label="Hours awarded">
                    {event.hoursAwarded} hours
                  </MetaTile>
                  <div className="rounded-xl bg-surface-2/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-faint">
                      <Users className="size-3.5" aria-hidden />
                      Capacity
                    </p>
                    <p className="mt-1 stat-figure text-sm font-semibold text-text">
                      {event.applicantsCount}/{event.capacity} applicants
                    </p>
                    <ProgressBar value={event.applicantsCount} max={event.capacity} size="sm" className="mt-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <h3 className="text-base font-bold">About this event</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{event.description}</p>
                {(event.skillsNeeded ?? []).length > 0 && (
                  <>
                    <h4 className="mt-6 text-sm font-semibold text-text">Skills needed</h4>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {event.skillsNeeded.map((skill) => (
                        <Badge key={skill} tone="outline">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.08 }}
            className="space-y-6"
          >
            <Card className="p-5 sm:p-6">
              <h3 className="text-base font-bold">{application ? 'Your application' : 'Join this event'}</h3>

              {application ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <StatusBadge status={application.status} />
                    <span className="text-[13px] text-faint">Applied {fromNow(application.appliedAt)}</span>
                  </div>
                  {application.motivation && (
                    <p className="rounded-xl bg-surface-2/70 p-3.5 text-[13px] italic leading-relaxed text-muted">
                      “{application.motivation}”
                    </p>
                  )}
                  {['pending', 'shortlisted'].includes(application.status) && (
                    <Button variant="danger-soft" className="w-full" onClick={() => setWithdrawOpen(true)}>
                      Withdraw application
                    </Button>
                  )}
                </div>
              ) : event.status === 'open' ? (
                <div className="mt-4 space-y-3">
                  <Button className="w-full" onClick={() => setApplyOpen(true)}>
                    <Send className="size-4" aria-hidden />
                    Apply now
                  </Button>
                  <p className="text-center text-[13px] text-faint">
                    <span className="stat-figure font-semibold text-text">{spotsLeft}</span>{' '}
                    {spotsLeft === 1 ? 'spot' : 'spots'} left
                  </p>
                </div>
              ) : (
                <p className="mt-4 rounded-xl bg-surface-2/70 p-3.5 text-[13px] leading-relaxed text-muted">
                  This event is {event.status} and no longer accepting applications. Explore other open
                  opportunities from the events page.
                </p>
              )}

              <Separator className="my-5" />

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" className="flex-1" onClick={() => toggle('event', event.id)}>
                  <Bookmark className={cn('size-4', bookmarked && 'fill-current text-primary')} aria-hidden />
                  {bookmarked ? 'Bookmarked' : 'Bookmark'}
                </Button>
                <span className="flex items-center gap-1 text-[13px] text-muted">
                  <CopyButton text={typeof window === 'undefined' ? '' : window.location.href} label="Copy event link" />
                  Share
                </span>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <h3 className="text-base font-bold">Hosted by</h3>
              <div className="mt-4 flex items-center gap-3">
                <Avatar name={event.ngoName} seed={event.ngoId} size="md" square />
                <div className="min-w-0 flex-1">
                  <Link
                    to={PATHS.volunteer.ngoDetail(event.ngoId)}
                    className="flex items-center gap-1.5 truncate text-sm font-semibold text-text hover:text-primary"
                  >
                    <span className="truncate">{event.ngoName}</span>
                    {event.ngoVerified && <BadgeCheck className="size-4 shrink-0 text-info" aria-hidden />}
                  </Link>
                  <Rating value={event.ngoRating ?? 0} showValue className="mt-0.5" />
                </div>
              </div>
              <Button variant="soft" size="sm" className="mt-4 w-full" asChild>
                <Link to={PATHS.volunteer.ngoDetail(event.ngoId)}>View NGO profile</Link>
              </Button>

              <Separator className="my-5" />
              <h4 className="text-sm font-semibold text-text">Recent reviews</h4>
              {reviewsQuery.isLoading ? (
                <SkeletonText lines={2} className="mt-3" />
              ) : reviews.length === 0 ? (
                <p className="mt-3 text-[13px] text-faint">No reviews yet for this NGO.</p>
              ) : (
                <ul className="mt-3 space-y-4">
                  {reviews.map((review) => (
                    <li key={review.id}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-2">
                          <Avatar name={review.volunteerName} seed={review.volunteerId} size="xs" />
                          <span className="truncate text-[13px] font-medium text-text">{review.volunteerName}</span>
                        </span>
                        <Rating value={review.rating} />
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{review.text}</p>
                      <p className="mt-1 text-xs text-faint">{fromNow(review.createdAt)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </motion.div>
        </div>
      )}

      {/* Apply dialog */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent size="md">
          <form onSubmit={handleSubmit(onApply)}>
            <DialogHeader
              title={`Apply to “${event?.title ?? 'this event'}”`}
              description="A short note about why you'd like to join helps the NGO pick the right volunteers."
            />
            <DialogBody className="pb-5">
              <FormField label="Motivation" error={errors.motivation} required>
                {(fieldId, invalid) => (
                  <Textarea
                    id={fieldId}
                    invalid={invalid}
                    rows={5}
                    maxLength={300}
                    showCount
                    placeholder="Share your motivation, relevant experience or availability…"
                    {...register('motivation')}
                  />
                )}
              </FormField>
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="secondary" onClick={() => setApplyOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={apply.isPending}>
                <Send className="size-4" aria-hidden />
                Submit application
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Withdraw confirmation */}
      <ConfirmDialog
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
        title="Withdraw application?"
        description={`You'll lose your place in the queue for “${event?.title}”. This cannot be undone.`}
        confirmLabel="Withdraw"
        onConfirm={() => withdraw.mutateAsync(application?.id)}
      />
    </div>
  );
}

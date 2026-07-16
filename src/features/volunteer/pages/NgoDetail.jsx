import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  Bookmark,
  CalendarDays,
  ExternalLink,
  FileCheck2,
  MapPin,
  MessageSquare,
  Star,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { fromNow } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useEventsList } from '@/hooks/queries/useEvents';
import { useStartConversation } from '@/hooks/queries/useMessages';
import { useNgo } from '@/hooks/queries/useNgos';
import { useCreateReview, useReviewsList } from '@/hooks/queries/useReviews';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/Dialog';
import { ProgressBar } from '@/components/ui/Progress';
import { Rating } from '@/components/ui/Rating';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { EventCard, EventCardSkeleton } from '../components/EventCard';
import { useBookmark } from '../components/useBookmark';

const MIN_REVIEW_LENGTH = 10;

function HeaderSkeleton() {
  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-start gap-5">
        <Skeleton className="size-20 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
      <SkeletonText lines={3} className="mt-6" />
    </Card>
  );
}

export default function NgoDetail() {
  const { id } = useParams();
  const { user, profileId } = useAuth();
  const navigate = useNavigate();
  const { isBookmarked, toggle } = useBookmark();

  const { data: ngo, isLoading, isError, refetch } = useNgo(id);
  const eventsQuery = useEventsList({ ngoId: id, status: 'open' });
  const reviewsQuery = useReviewsList({ ngoId: id });

  const startConversation = useStartConversation();
  const createReview = useCreateReview();

  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');

  const verified = ngo?.verification?.status === 'verified';
  const bookmarked = isBookmarked('ngo', id);
  const openEvents = eventsQuery.data ?? [];
  const reviews = reviewsQuery.data ?? [];
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : (ngo?.rating ?? 0);
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));
  const websiteUrl = ngo?.website?.startsWith('http') ? ngo.website : `https://${ngo?.website ?? ''}`;
  const reviewValid = reviewRating > 0 && reviewText.trim().length >= MIN_REVIEW_LENGTH;

  async function handleMessage() {
    await startConversation.mutateAsync({ fromUserId: user.id, toUserId: ngo.userId });
    navigate(PATHS.volunteer.messages);
  }

  async function handleReviewSubmit() {
    await createReview.mutateAsync({
      ngoId: id,
      volunteerId: profileId,
      eventId: null,
      rating: reviewRating,
      text: reviewText.trim(),
    });
    setReviewOpen(false);
    setReviewRating(0);
    setReviewText('');
  }

  return (
    <div>
      <PageHeader
        title="NGO profile"
        breadcrumbs={[
          { label: 'NGOs', to: PATHS.volunteer.ngos },
          { label: ngo?.name ?? 'Organisation' },
        ]}
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : isLoading || !ngo ? (
        <HeaderSkeleton />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="space-y-6"
        >
          {/* Header card */}
          <Card>
            <CardContent>
              <div className="flex flex-wrap items-start gap-5">
                <Avatar name={ngo.name} seed={ngo.id} size="xl" square />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-xl font-extrabold sm:text-2xl">{ngo.name}</h2>
                    {verified && (
                      <Badge tone="success">
                        <BadgeCheck className="size-3.5" aria-hidden />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Rating value={ngo.rating ?? 0} showValue />
                    <span className="text-[13px] text-faint">({formatNumber(ngo.reviewCount ?? 0)} reviews)</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-muted">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5 text-faint" aria-hidden />
                      {ngo.city}
                    </span>
                    {ngo.website && (
                      <a
                        href={websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 text-primary hover:underline"
                      >
                        <ExternalLink className="size-3.5" aria-hidden />
                        {ngo.website}
                      </a>
                    )}
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-3.5 text-faint" aria-hidden />
                      Founded {ngo.foundedYear}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileCheck2 className="size-3.5 text-faint" aria-hidden />
                      Reg. {ngo.registrationNo}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button onClick={handleMessage} loading={startConversation.isPending}>
                    <MessageSquare className="size-4" aria-hidden />
                    Message NGO
                  </Button>
                  <Button variant="secondary" onClick={() => setReviewOpen(true)}>
                    <Star className="size-4" aria-hidden />
                    Write a review
                  </Button>
                  <IconButton
                    label={bookmarked ? 'Remove bookmark' : 'Bookmark NGO'}
                    variant="secondary"
                    onClick={() => toggle('ngo', id)}
                  >
                    <Bookmark className={cn('size-4', bookmarked && 'fill-current text-primary')} aria-hidden />
                  </IconButton>
                </div>
              </div>

              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted">{ngo.about}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(ngo.causes ?? []).map((cause) => (
                  <Badge key={cause} tone="primary">
                    {cause}
                  </Badge>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-5">
                {[
                  { label: 'Volunteers', value: ngo.volunteersCount, icon: Users },
                  { label: 'Events hosted', value: ngo.eventsHosted, icon: CalendarDays },
                  { label: 'Reviews', value: ngo.reviewCount, icon: Star },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className="hidden size-9 items-center justify-center rounded-xl bg-primary-soft sm:flex">
                      <Icon className="size-4 text-primary" aria-hidden />
                    </span>
                    <div>
                      <p className="stat-figure text-lg font-bold leading-tight text-text">
                        {formatNumber(value ?? 0)}
                      </p>
                      <p className="text-xs text-muted">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Open events */}
          <section>
            <h3 className="mb-4 text-base font-bold">Open events</h3>
            {eventsQuery.isError ? (
              <ErrorState
                compact
                onRetry={eventsQuery.refetch}
                className="rounded-card border border-border bg-surface"
              />
            ) : eventsQuery.isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <EventCardSkeleton key={i} />
                ))}
              </div>
            ) : openEvents.length === 0 ? (
              <Card>
                <EmptyState
                  compact
                  icon={CalendarDays}
                  title="No open events right now"
                  description="Bookmark this NGO to keep an eye on their upcoming opportunities."
                  actionLabel="Browse all events"
                  onAction={() => navigate(PATHS.volunteer.events)}
                />
              </Card>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {openEvents.map((event, index) => (
                  <EventCard key={event.id} event={event} index={index} />
                ))}
              </div>
            )}
          </section>

          {/* Reviews */}
          <section>
            <h3 className="mb-4 text-base font-bold">Reviews</h3>
            {reviewsQuery.isError ? (
              <ErrorState
                compact
                onRetry={reviewsQuery.refetch}
                className="rounded-card border border-border bg-surface"
              />
            ) : reviewsQuery.isLoading ? (
              <Card className="p-6">
                <SkeletonText lines={4} />
              </Card>
            ) : (
              <div className="grid gap-6 lg:grid-cols-3">
                <Card className="h-fit p-6">
                  <div className="flex items-end gap-3">
                    <span className="stat-figure text-4xl font-bold leading-none text-text">
                      {average.toFixed(1)}
                    </span>
                    <div>
                      <Rating value={average} />
                      <p className="mt-1 text-xs text-muted">
                        {formatNumber(reviews.length)} {reviews.length === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-2.5">
                    {distribution.map(({ star, count }) => (
                      <div key={star} className="flex items-center gap-3">
                        <span className="stat-figure w-3 text-[13px] font-medium text-muted">{star}</span>
                        <Star className="size-3.5 fill-accent text-accent" aria-hidden />
                        <ProgressBar
                          value={count}
                          max={Math.max(1, reviews.length)}
                          size="sm"
                          tone="accent"
                          className="flex-1"
                        />
                        <span className="stat-figure w-6 text-right text-xs text-faint">{count}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                <div className="space-y-4 lg:col-span-2">
                  {reviews.length === 0 ? (
                    <Card>
                      <EmptyState
                        compact
                        icon={Star}
                        title="No reviews yet"
                        description="Volunteered with this NGO? Be the first to share your experience."
                        actionLabel="Write a review"
                        onAction={() => setReviewOpen(true)}
                      />
                    </Card>
                  ) : (
                    reviews.map((review, index) => (
                      <motion.div
                        key={review.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.24) }}
                      >
                        <Card className="p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <Avatar name={review.volunteerName} seed={review.volunteerId} size="sm" />
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-text">{review.volunteerName}</p>
                                <p className="text-xs text-faint">{fromNow(review.createdAt)}</p>
                              </div>
                            </div>
                            <Rating value={review.rating} />
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-muted">{review.text}</p>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            )}
          </section>
        </motion.div>
      )}

      {/* Review dialog */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent size="md">
          <DialogHeader
            title={`Review ${ngo?.name ?? 'this NGO'}`}
            description="Your feedback helps other volunteers choose where to give their time."
          />
          <DialogBody className="space-y-4 pb-5">
            <div>
              <p className="mb-1.5 text-sm font-medium text-text">Your rating</p>
              <Rating value={reviewRating} onChange={setReviewRating} size="lg" />
            </div>
            <div>
              <label htmlFor="review-text" className="mb-1.5 block text-sm font-medium text-text">
                Your experience
              </label>
              <Textarea
                id="review-text"
                rows={5}
                maxLength={300}
                showCount
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="What was volunteering with this organisation like?"
              />
              <p className="mt-1.5 text-[13px] text-faint">
                Pick a star rating and write at least {MIN_REVIEW_LENGTH} characters.
              </p>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setReviewOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReviewSubmit} disabled={!reviewValid} loading={createReview.isPending}>
              Post review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

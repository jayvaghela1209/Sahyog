import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flag, FlagOff, MessageSquare, MoreHorizontal } from 'lucide-react';
import { fromNow } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useReviewsList, useSetReviewFlagged } from '@/hooks/queries/useReviews';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { ProgressBar } from '@/components/ui/Progress';
import { Rating } from '@/components/ui/Rating';
import { Select } from '@/components/ui/Select';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All ratings' },
  ...[5, 4, 3, 2, 1].map((star) => ({ value: String(star), label: `${star} star${star > 1 ? 's' : ''}` })),
];

function ReviewCard({ review, onToggleFlag, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.3) }}
    >
      <Card>
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={review.volunteerName} seed={review.volunteerId} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-text">{review.volunteerName}</p>
                <p className="flex items-center gap-2 text-xs text-muted">
                  <Rating value={review.rating} />
                  {fromNow(review.createdAt)}
                </p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton label={`Actions for review by ${review.volunteerName}`} size="icon-sm">
                  <MoreHorizontal className="size-4" aria-hidden />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {review.isFlagged ? (
                  <DropdownMenuItem icon={FlagOff} onSelect={() => onToggleFlag(review.id, false)}>
                    Clear flag
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem icon={Flag} onSelect={() => onToggleFlag(review.id, true)}>
                    Flag for moderation
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-muted">{review.text}</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {review.eventTitle && <Badge tone="outline">{review.eventTitle}</Badge>}
            {review.isFlagged && (
              <Badge tone="warning" dot>
                Flagged
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Reviews() {
  const { profileId } = useAuth();
  const { data, isLoading, isError, refetch } = useReviewsList({ ngoId: profileId });
  const setFlagged = useSetReviewFlagged();
  const [filter, setFilter] = useState('all');

  const summary = useMemo(() => {
    const rows = data ?? [];
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    rows.forEach((review) => {
      distribution[review.rating] = (distribution[review.rating] ?? 0) + 1;
    });
    const average = rows.length ? rows.reduce((sum, review) => sum + review.rating, 0) / rows.length : 0;
    return { count: rows.length, average, distribution };
  }, [data]);

  const filtered = useMemo(
    () => (filter === 'all' ? data ?? [] : (data ?? []).filter((review) => review.rating === Number(filter))),
    [data, filter]
  );

  return (
    <div>
      <PageHeader
        title="Reviews"
        description="What volunteers say after working with your organisation."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
          {/* Summary */}
          <Card className="lg:sticky lg:top-20">
            <CardContent className="p-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-10 w-24" />
                  <SkeletonText lines={5} />
                </div>
              ) : (
                <>
                  <div className="flex items-end gap-3">
                    <span className="stat-figure text-4xl font-bold leading-none text-text">
                      {summary.average.toFixed(1)}
                    </span>
                    <div className="pb-0.5">
                      <Rating value={summary.average} />
                      <p className="mt-1 text-xs text-muted">
                        {formatNumber(summary.count)} review{summary.count === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-2.5">
                    {[5, 4, 3, 2, 1].map((star) => (
                      <div key={star} className="flex items-center gap-3">
                        <span className="stat-figure w-6 shrink-0 text-right text-[13px] font-medium text-muted">
                          {star}★
                        </span>
                        <ProgressBar
                          size="sm"
                          className="flex-1"
                          tone="accent"
                          value={summary.distribution[star]}
                          max={Math.max(1, summary.count)}
                        />
                        <span className="stat-figure w-6 shrink-0 text-[13px] text-faint">
                          {summary.distribution[star]}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Review list */}
          <div>
            <div className="mb-4 flex items-center justify-end">
              <Select size="sm" className="w-36" value={filter} onValueChange={setFilter} options={FILTER_OPTIONS} />
            </div>
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-36 w-full rounded-card" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <Card>
                <EmptyState
                  icon={MessageSquare}
                  title={filter === 'all' ? 'No reviews yet' : 'No reviews with this rating'}
                  description={
                    filter === 'all'
                      ? 'Reviews arrive after volunteers complete your events.'
                      : 'Try a different rating filter.'
                  }
                />
              </Card>
            ) : (
              <div className="space-y-4">
                {filtered.map((review, index) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    index={index}
                    onToggleFlag={(id, isFlagged) => setFlagged.mutate({ id, isFlagged })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

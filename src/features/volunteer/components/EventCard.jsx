import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { BadgeCheck, Bookmark, CalendarDays, Clock, Globe, MapPin } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDateRange } from '@/lib/date';
import { titleCase } from '@/lib/format';
import { PATHS } from '@/constants/routes';
import { gradientFor } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { useBookmark } from './useBookmark';

/**
 * Event tile for browse grids: gradient cover strip, category badge,
 * NGO line, schedule/location meta, hours chip and capacity fill.
 */
export function EventCard({ event, index = 0 }) {
  const { isBookmarked, toggle } = useBookmark();
  const bookmarked = isBookmarked('event', event.id);
  const remote = event.mode === 'remote';
  const ModeIcon = remote ? Globe : MapPin;
  const fillTone = event.capacity && event.applicantsCount / event.capacity >= 0.9 ? 'warning' : 'primary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.28) }}
      className="h-full"
    >
      <Card interactive className="flex h-full flex-col overflow-hidden">
        <div className="relative h-20 shrink-0" style={{ background: gradientFor(event.id) }}>
          <Badge className="absolute bottom-3 left-4 bg-surface/90 text-text shadow-xs backdrop-blur-sm">
            {event.category}
          </Badge>
          <IconButton
            label={bookmarked ? 'Remove bookmark' : 'Bookmark event'}
            size="icon-sm"
            onClick={() => toggle('event', event.id)}
            className="absolute right-2.5 top-2.5 text-white hover:bg-white/20 hover:text-white"
          >
            <Bookmark className={cn('size-4', bookmarked && 'fill-current')} aria-hidden />
          </IconButton>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="min-w-0">
            <Link
              to={PATHS.volunteer.eventDetail(event.id)}
              className="line-clamp-2 font-heading text-[15px] font-bold leading-snug text-text transition-colors hover:text-primary"
            >
              {event.title}
            </Link>
            <p className="mt-1 flex items-center gap-1 text-[13px] text-muted">
              {event.ngoVerified && <BadgeCheck className="size-3.5 shrink-0 text-info" aria-hidden />}
              <span className="truncate">{event.ngoName}</span>
            </p>
          </div>

          <div className="space-y-1.5 text-[13px] text-muted">
            <p className="flex items-center gap-2">
              <CalendarDays className="size-3.5 shrink-0 text-faint" aria-hidden />
              {formatDateRange(event.startsAt, event.endsAt)}
            </p>
            <p className="flex items-center gap-2">
              <ModeIcon className="size-3.5 shrink-0 text-faint" aria-hidden />
              <span className="truncate">
                {remote ? 'Remote' : event.city} · {titleCase(event.mode)}
              </span>
            </p>
          </div>

          <div className="mt-auto space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 stat-figure text-xs font-semibold text-accent">
                <Clock className="size-3" aria-hidden />
                {event.hoursAwarded} hrs
              </span>
              <StatusBadge status={event.status} />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-faint">
                <span>Applicants</span>
                <span className="stat-figure">
                  {event.applicantsCount}/{event.capacity}
                </span>
              </div>
              <ProgressBar value={event.applicantsCount} max={event.capacity} size="sm" tone={fillTone} />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

export function EventCardSkeleton() {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <Skeleton className="h-20 shrink-0 rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3.5 w-3/5" />
        <Skeleton className="h-3.5 w-2/3" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>
    </Card>
  );
}

import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { BadgeCheck, Bookmark, CalendarDays, MapPin, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { PATHS } from '@/constants/routes';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Rating } from '@/components/ui/Rating';
import { Skeleton } from '@/components/ui/Skeleton';
import { useBookmark } from './useBookmark';

const MAX_CAUSE_CHIPS = 2;

/**
 * NGO tile for browse grids — the whole card links to the NGO detail page;
 * the bookmark button sits above the link overlay.
 */
export function NgoCard({ ngo, index = 0 }) {
  const { isBookmarked, toggle } = useBookmark();
  const bookmarked = isBookmarked('ngo', ngo.id);
  const verified = ngo.verification?.status === 'verified';
  const causes = ngo.causes ?? [];
  const overflow = causes.length - MAX_CAUSE_CHIPS;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.28) }}
      className="h-full"
    >
      <Card interactive className="relative flex h-full flex-col p-5">
        <Link
          to={PATHS.volunteer.ngoDetail(ngo.id)}
          aria-label={`View ${ngo.name}`}
          className="absolute inset-0 rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
        <IconButton
          label={bookmarked ? 'Remove bookmark' : 'Bookmark NGO'}
          size="icon-sm"
          onClick={() => toggle('ngo', ngo.id)}
          className="absolute right-3 top-3 z-10"
        >
          <Bookmark className={cn('size-4', bookmarked && 'fill-current text-primary')} aria-hidden />
        </IconButton>

        <div className="flex items-start gap-4 pr-8">
          <Avatar name={ngo.name} seed={ngo.id} size="lg" square />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-heading text-[15px] font-bold leading-snug text-text">
              <span className="truncate">{ngo.name}</span>
              {verified && <BadgeCheck className="size-4 shrink-0 text-info" aria-hidden />}
            </p>
            <Rating value={ngo.rating ?? 0} showValue className="mt-1" />
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted">
              <MapPin className="size-3.5 shrink-0 text-faint" aria-hidden />
              {ngo.city}
            </p>
          </div>
        </div>

        <div className="mb-4 mt-4 flex flex-wrap gap-1.5">
          {causes.slice(0, MAX_CAUSE_CHIPS).map((cause) => (
            <Badge key={cause} tone="primary">
              {cause}
            </Badge>
          ))}
          {overflow > 0 && <Badge tone="outline">+{overflow} more</Badge>}
        </div>

        <div className="mt-auto flex items-center gap-5 border-t border-border pt-4 text-[13px] text-muted">
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5 text-faint" aria-hidden />
            <span className="stat-figure font-semibold text-text">{formatNumber(ngo.volunteersCount ?? 0)}</span>
            volunteers
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-faint" aria-hidden />
            <span className="stat-figure font-semibold text-text">{formatNumber(ngo.eventsHosted ?? 0)}</span>
            events
          </span>
        </div>
      </Card>
    </motion.div>
  );
}

export function NgoCardSkeleton() {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start gap-4">
        <Skeleton className="size-14 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-1/3" />
        </div>
      </div>
      <div className="mt-4 flex gap-1.5">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-3.5 w-2/3" />
    </Card>
  );
}

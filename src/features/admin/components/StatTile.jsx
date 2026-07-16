import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

const medallionTones = {
  primary: 'bg-primary-soft text-primary',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
  info: 'bg-info-soft text-info',
  neutral: 'bg-surface-2 text-muted',
};

/**
 * Compact numeric tile for admin overviews.
 * size "sm": dense row tile (Dashboard second row / Ngos stat row).
 * size "lg": big metric tile (Metrics grid).
 * Pass `to` to make the whole tile a link (shows a subtle corner arrow).
 */
export function StatTile({ icon: Icon, label, value, hint, tone = 'primary', to, size = 'sm', loading, className }) {
  if (loading) {
    return (
      <Card className={cn('flex items-center gap-3.5 p-4', size === 'lg' && 'p-5', className)}>
        <Skeleton className={cn('shrink-0 rounded-xl', size === 'lg' ? 'size-11' : 'size-9')} />
        <div className="min-w-0 flex-1">
          <Skeleton className={cn('w-20', size === 'lg' ? 'h-7' : 'h-5')} />
          <Skeleton className="mt-2 h-3 w-24" />
        </div>
      </Card>
    );
  }

  const body = (
    <>
      <span
        className={cn(
          'flex shrink-0 items-center justify-center rounded-xl',
          size === 'lg' ? 'size-11' : 'size-9',
          medallionTones[tone] ?? medallionTones.primary
        )}
      >
        {Icon && <Icon className={size === 'lg' ? 'size-5' : 'size-4'} aria-hidden />}
      </span>
      <span className="min-w-0 flex-1">
        <motion.span
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className={cn(
            'stat-figure block truncate font-bold leading-tight text-text',
            size === 'lg' ? 'text-3xl' : 'text-lg'
          )}
        >
          {value}
        </motion.span>
        <span className="mt-0.5 block truncate text-[13px] font-medium text-muted">{label}</span>
        {hint && <span className="mt-0.5 block truncate text-xs text-faint">{hint}</span>}
      </span>
      {to && <ArrowUpRight className="size-4 shrink-0 self-start text-faint" aria-hidden />}
    </>
  );

  const cardClass = cn('flex items-center gap-3.5 p-4', size === 'lg' && 'gap-4 p-5', className);

  if (to) {
    return (
      <Card interactive className="overflow-hidden">
        <Link to={to} aria-label={`${label}: ${value}`} className={cn(cardClass, 'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring')}>
          {body}
        </Link>
      </Card>
    );
  }

  return <Card className={cardClass}>{body}</Card>;
}

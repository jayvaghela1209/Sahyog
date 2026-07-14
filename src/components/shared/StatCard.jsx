import { TrendingDown, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { SparkLine } from '@/components/charts/SparkLine';

/**
 * KPI tile: label, big numeric value, optional delta vs previous period and sparkline.
 */
export function StatCard({ label, value, delta, deltaLabel = 'vs last month', icon: Icon, spark, loading, className }) {
  if (loading) {
    return (
      <Card className={cn('p-5', className)}>
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="mt-3 h-8 w-32" />
        <Skeleton className="mt-3 h-3.5 w-28" />
      </Card>
    );
  }

  const up = typeof delta === 'number' && delta >= 0;

  return (
    <Card interactive className={cn('relative overflow-hidden p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        {Icon && (
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft">
            <Icon className="size-4.5 text-primary" aria-hidden />
          </span>
        )}
      </div>
      <motion.p
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05 }}
        className="stat-figure mt-1 text-[28px] font-bold leading-tight text-text"
      >
        {value}
      </motion.p>
      {typeof delta === 'number' && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[13px]">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 stat-figure text-xs font-semibold',
              up ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
            )}
          >
            {up ? <TrendingUp className="size-3" aria-hidden /> : <TrendingDown className="size-3" aria-hidden />}
            {Math.abs(delta)}%
          </span>
          <span className="text-faint">{deltaLabel}</span>
        </p>
      )}
      {spark && (
        <div className="mt-3 -mb-1">
          <SparkLine data={spark} tone={typeof delta === 'number' ? (up ? 'success' : 'danger') : undefined} />
        </div>
      )}
    </Card>
  );
}

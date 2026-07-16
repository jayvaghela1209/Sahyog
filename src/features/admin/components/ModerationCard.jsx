import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, CalendarDays, Check, Flag, Search, Star, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fromNow } from '@/lib/date';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';

const TARGET_META = {
  event: { icon: CalendarDays, tint: 'bg-primary-soft text-primary', label: 'Event' },
  review: { icon: Star, tint: 'bg-warning-soft text-warning', label: 'Review' },
  ngo: { icon: Building2, tint: 'bg-accent-soft text-accent', label: 'NGO' },
};

/**
 * One flag in the moderation work queue: target medallion, reason, reporter
 * and status, plus stage-appropriate actions (open → review → resolve/dismiss).
 */
export function ModerationCard({ flag, onSetStatus }) {
  const [pending, setPending] = useState(null);
  const meta = TARGET_META[flag.targetType] ?? { icon: Flag, tint: 'bg-surface-2 text-muted', label: 'Content' };
  const Icon = meta.icon;

  async function act(status) {
    try {
      setPending(status);
      await onSetStatus(status);
    } finally {
      setPending(null);
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.22 }}
    >
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', meta.tint)}>
            <Icon className="size-5" aria-hidden />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <p className="text-sm font-semibold text-text">{flag.targetLabel}</p>
              <span className="text-xs text-faint">{meta.label}</span>
              <StatusBadge status={flag.status} className="sm:ml-auto" />
            </div>
            <p className="mt-1 text-[13px] font-medium text-danger">{flag.reason}</p>
            {flag.details && <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{flag.details}</p>}
            <p className="mt-2 text-xs text-faint">
              Reported by {flag.reporterName} · {fromNow(flag.createdAt)}
            </p>
          </div>

          {(flag.status === 'open' || flag.status === 'reviewing') && (
            <div className="flex shrink-0 items-center gap-2 sm:pt-0.5">
              {flag.status === 'open' && (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={pending === 'reviewing'}
                  onClick={() => act('reviewing')}
                >
                  <Search className="size-4" aria-hidden />
                  Start review
                </Button>
              )}
              {flag.status === 'reviewing' && (
                <>
                  <Button variant="primary" size="sm" loading={pending === 'resolved'} onClick={() => act('resolved')}>
                    <Check className="size-4" aria-hidden />
                    Resolve
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={pending === 'dismissed'}
                    onClick={() => act('dismissed')}
                  >
                    <X className="size-4" aria-hidden />
                    Dismiss
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

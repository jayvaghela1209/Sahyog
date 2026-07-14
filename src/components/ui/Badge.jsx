import { cn } from '@/lib/cn';
import { STATUS_TONE } from '@/constants/enums';
import { titleCase } from '@/lib/format';

const tones = {
  neutral: 'bg-surface-2 text-muted',
  primary: 'bg-primary-soft text-primary',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  danger: 'bg-danger-soft text-danger',
  warning: 'bg-warning-soft text-warning',
  info: 'bg-info-soft text-info',
  outline: 'border border-border text-muted bg-transparent',
};

const dotTones = {
  neutral: 'bg-faint',
  primary: 'bg-primary',
  accent: 'bg-accent',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning-strong',
  info: 'bg-info',
  outline: 'bg-faint',
};

export function Badge({ tone = 'neutral', dot = false, className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        'hc:border hc:border-current',
        tones[tone],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dotTones[tone])} aria-hidden />}
      {children}
    </span>
  );
}

/** Domain-status badge — resolves tone from STATUS_TONE automatically. */
export function StatusBadge({ status, className, ...props }) {
  return (
    <Badge tone={STATUS_TONE[status] ?? 'neutral'} dot className={className} {...props}>
      {titleCase(status ?? 'unknown')}
    </Badge>
  );
}

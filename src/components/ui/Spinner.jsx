import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

const sizes = { sm: 'size-4', md: 'size-6', lg: 'size-8' };

export function Spinner({ size = 'md', className, label = 'Loading' }) {
  return (
    <span role="status" aria-label={label} className="inline-flex">
      <Loader2 className={cn('animate-spin text-muted', sizes[size], className)} aria-hidden />
    </span>
  );
}

/** Centered spinner for filling a content region. */
export function SpinnerBlock({ className, label }) {
  return (
    <div className={cn('flex min-h-40 items-center justify-center', className)}>
      <Spinner size="lg" label={label} />
    </div>
  );
}

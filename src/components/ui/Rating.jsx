import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

/** Read-only by default; pass onChange for input mode. */
export function Rating({ value = 0, onChange, size = 'sm', showValue = false, className }) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  const starSize = size === 'lg' ? 'size-6' : size === 'md' ? 'size-5' : 'size-4';
  const interactive = Boolean(onChange);

  return (
    <span className={cn('inline-flex items-center gap-0.5', className)}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(active);
        const StarEl = (
          <Star
            className={cn(
              starSize,
              'transition-colors',
              filled ? 'fill-accent text-accent' : 'fill-transparent text-border-strong'
            )}
            aria-hidden
          />
        );
        if (!interactive) return <span key={star}>{StarEl}</span>;
        return (
          <button
            key={star}
            type="button"
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring"
          >
            {StarEl}
          </button>
        );
      })}
      {showValue && <span className="ml-1.5 stat-figure text-sm font-medium text-text">{value.toFixed(1)}</span>}
    </span>
  );
}

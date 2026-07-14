import { Link } from 'react-router';
import { cn } from '@/lib/cn';
import { PATHS } from '@/constants/routes';

export function BrandMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-8', className)} aria-hidden>
      <defs>
        <linearGradient id="brand-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#brand-g)" />
      <path
        d="M32 14c-7.2 0-12.5 3.9-12.5 9.6 0 11.4 20 8 20 16.2 0 3.2-3.1 5.2-7.5 5.2-4.6 0-8.1-2.2-9.9-5.9l-5.1 3c2.6 5.3 8.2 8.4 15 8.4 8 0 13.5-4.2 13.5-10.7 0-11.7-20-8.5-20-16.2 0-2.7 2.7-4.4 6.5-4.4 3.9 0 6.8 1.7 8.5 4.7l4.9-3C43.1 16.7 38.2 14 32 14z"
        fill="#fff"
        opacity="0.95"
      />
    </svg>
  );
}

/** Logo + wordmark. `to` defaults to the public home. */
export function Brand({ to = PATHS.home, withText = true, className, textClassName }) {
  return (
    <Link
      to={to}
      className={cn('flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-ring rounded-lg', className)}
      aria-label="Sahayog home"
    >
      <BrandMark />
      {withText && (
        <span className={cn('font-heading text-lg font-extrabold tracking-tight text-text', textClassName)}>
          Sahayog
        </span>
      )}
    </Link>
  );
}

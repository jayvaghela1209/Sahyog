import { Slot } from 'radix-ui';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium ' +
  'rounded-btn transition-all duration-150 select-none ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
  'disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98]';

const variants = {
  primary: 'bg-primary text-primary-fg shadow-sm hover:bg-primary-hover',
  accent: 'bg-accent text-accent-fg shadow-sm hover:bg-accent-hover',
  secondary: 'bg-surface text-text border border-border shadow-xs hover:bg-surface-2 hover:border-border-strong',
  soft: 'bg-primary-soft text-primary hover:brightness-95 dark:hover:brightness-110',
  ghost: 'text-muted hover:bg-surface-2 hover:text-text',
  danger: 'bg-danger text-white shadow-sm hover:brightness-110',
  'danger-soft': 'bg-danger-soft text-danger hover:brightness-95 dark:hover:brightness-110',
  link: 'text-primary underline-offset-4 hover:underline h-auto p-0',
};

const sizes = {
  xs: 'h-7 px-2.5 text-xs',
  sm: 'h-8.5 px-3.5 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11.5 px-5.5 text-[15px]',
  'icon-sm': 'size-8.5 shrink-0',
  icon: 'size-10 shrink-0',
};

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}) {
  const classes = cn(base, variants[variant], sizes[size], className);

  // Slot requires exactly one element child — no spinner sibling in asChild mode.
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      type={props.type || 'button'}
      className={classes}
      disabled={disabled || loading}
      data-loading={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/** Icon-only button — aria-label is required by design. */
export function IconButton({ label, size = 'icon', variant = 'ghost', children, ...props }) {
  return (
    <Button variant={variant} size={size} aria-label={label} title={label} {...props}>
      {children}
    </Button>
  );
}

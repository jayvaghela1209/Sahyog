import { cn } from '@/lib/cn';

export function Input({ className, icon: Icon, trailing, invalid, ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint"
          aria-hidden
        />
      )}
      <input
        aria-invalid={invalid || undefined}
        className={cn(
          'h-10 w-full rounded-input border border-border bg-surface px-3.5 text-sm text-text',
          'placeholder:text-faint shadow-xs transition-colors',
          'hover:border-border-strong',
          'focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-ring/25',
          'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70',
          Icon && 'pl-10',
          trailing && 'pr-10',
          invalid && 'border-danger focus:border-danger focus:outline-danger/20',
          className
        )}
        {...props}
      />
      {trailing && (
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-faint">{trailing}</span>
      )}
    </div>
  );
}

import { cn } from '@/lib/cn';

export function Card({ className, elevated = false, interactive = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-card border border-border bg-surface',
        elevated ? 'shadow-card' : 'shadow-xs',
        interactive &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card',
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1 p-5 pb-0 sm:p-6 sm:pb-0', className)} {...props} />;
}

export function CardTitle({ className, as: Tag = 'h3', ...props }) {
  return <Tag className={cn('text-base font-semibold', className)} {...props} />;
}

export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm text-muted', className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn('p-5 sm:p-6', className)} {...props} />;
}

export function CardFooter({ className, ...props }) {
  return (
    <div className={cn('flex items-center gap-3 border-t border-border p-4 px-5 sm:px-6', className)} {...props} />
  );
}

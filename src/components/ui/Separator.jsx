import { cn } from '@/lib/cn';

export function Separator({ orientation = 'horizontal', className, label }) {
  if (label) {
    return (
      <div className={cn('flex items-center gap-3 text-xs text-faint', className)} role="separator">
        <span className="h-px flex-1 bg-border" />
        {label}
        <span className="h-px flex-1 bg-border" />
      </div>
    );
  }
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(
        'bg-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px self-stretch',
        className
      )}
    />
  );
}

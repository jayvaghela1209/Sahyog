import { cn } from '@/lib/cn';

export function Kbd({ className, children }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-border',
        'bg-surface-2 px-1.5 font-sans text-[11px] font-medium text-muted shadow-xs',
        className
      )}
    >
      {children}
    </kbd>
  );
}

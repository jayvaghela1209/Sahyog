import { CloudOff, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';

/** Query-failure state with retry — pairs with the simulated fake-API errors. */
export function ErrorState({ title = 'Something went wrong', description, onRetry, compact = false, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-8' : 'py-16', className)}>
      <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-danger-soft">
        <CloudOff className="size-6 text-danger" aria-hidden />
      </div>
      <h3 className="text-[15px] font-semibold text-text">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-muted">
        {description ?? 'The request could not be completed. Please try again.'}
      </p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden />
          Try again
        </Button>
      )}
    </div>
  );
}

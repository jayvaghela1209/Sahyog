import { useState } from 'react';
import { cn } from '@/lib/cn';

export function Textarea({ className, invalid, maxLength, showCount = false, onChange, ...props }) {
  const [count, setCount] = useState((props.defaultValue ?? props.value ?? '').length);

  return (
    <div className="relative">
      <textarea
        aria-invalid={invalid || undefined}
        maxLength={maxLength}
        rows={props.rows ?? 4}
        onChange={(event) => {
          if (showCount) setCount(event.target.value.length);
          onChange?.(event);
        }}
        className={cn(
          'w-full resize-y rounded-input border border-border bg-surface px-3.5 py-2.5 text-sm text-text',
          'placeholder:text-faint shadow-xs transition-colors',
          'hover:border-border-strong',
          'focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-ring/25',
          'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70',
          invalid && 'border-danger focus:border-danger focus:outline-danger/20',
          showCount && 'pb-7',
          className
        )}
        {...props}
      />
      {showCount && maxLength && (
        <span className="pointer-events-none absolute bottom-2.5 right-3 stat-figure text-xs text-faint">
          {count}/{maxLength}
        </span>
      )}
    </div>
  );
}

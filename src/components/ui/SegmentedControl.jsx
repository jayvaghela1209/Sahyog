import { motion } from 'framer-motion';
import { useId } from 'react';
import { cn } from '@/lib/cn';

/** Compact toggle group. options: [{ value, label?, icon? }] */
export function SegmentedControl({ options = [], value, onValueChange, className, ariaLabel }) {
  const layoutId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn('inline-flex items-center gap-0.5 rounded-xl bg-surface-2 p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={option.label ?? option.value}
            onClick={() => onValueChange(option.value)}
            className={cn(
              'relative inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-[13px] font-medium transition-colors',
              active ? 'text-text' : 'text-muted hover:text-text'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[10px] bg-surface shadow-xs"
                transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {option.icon && <option.icon className="size-4" aria-hidden />}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

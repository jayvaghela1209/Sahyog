import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

/** Multi-step form header. steps: [{ id, label }], current = index. */
export function Stepper({ steps = [], current = 0, className }) {
  return (
    <ol className={cn('flex items-center gap-2', className)}>
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step.id ?? index} className={cn('flex items-center gap-2', index < steps.length - 1 && 'flex-1')}>
            <span className="flex items-center gap-2.5">
              <motion.span
                animate={{ scale: active ? 1.08 : 1 }}
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full stat-figure text-xs font-semibold transition-colors',
                  done && 'bg-success text-white',
                  active && 'bg-primary text-primary-fg shadow-sm',
                  !done && !active && 'border border-border bg-surface text-muted'
                )}
              >
                {done ? <Check className="size-3.5" aria-hidden /> : index + 1}
              </motion.span>
              <span
                className={cn(
                  'hidden text-[13px] font-medium sm:block',
                  active ? 'text-text' : done ? 'text-muted' : 'text-faint'
                )}
              >
                {step.label}
              </span>
            </span>
            {index < steps.length - 1 && (
              <span className={cn('h-px flex-1 rounded-full', done ? 'bg-success' : 'bg-border')} aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}

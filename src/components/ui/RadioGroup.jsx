import { RadioGroup as RadioPrimitive } from 'radix-ui';
import { cn } from '@/lib/cn';

/** options: [{ value, label, description? }] */
export function RadioGroup({ options = [], value, onValueChange, className, cards = false, ...props }) {
  return (
    <RadioPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      className={cn(cards ? 'grid gap-3 sm:grid-cols-2' : 'space-y-2.5', className)}
      {...props}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'flex cursor-pointer items-start gap-3 text-sm',
            cards &&
              'rounded-xl border border-border bg-surface p-4 shadow-xs transition-all hover:border-border-strong has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft/40'
          )}
        >
          <RadioPrimitive.Item
            value={option.value}
            className={cn(
              'mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface',
              'shadow-xs transition-colors hover:border-primary',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              'data-[state=checked]:border-primary'
            )}
          >
            <RadioPrimitive.Indicator className="size-2.5 rounded-full bg-primary" />
          </RadioPrimitive.Item>
          <span>
            <span className="font-medium text-text">{option.label}</span>
            {option.description && <span className="mt-0.5 block text-[13px] text-muted">{option.description}</span>}
          </span>
        </label>
      ))}
    </RadioPrimitive.Root>
  );
}

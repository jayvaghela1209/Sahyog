import { Select as SelectPrimitive } from 'radix-ui';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Styled single select. options: [{ value, label, icon? }]
 * Controlled via value/onValueChange (bind with RHF Controller through FormField).
 */
export function Select({
  options = [],
  value,
  onValueChange,
  placeholder = 'Select…',
  invalid,
  disabled,
  id,
  className,
  align = 'start',
  size = 'md',
}) {
  return (
    <SelectPrimitive.Root value={value ?? ''} onValueChange={onValueChange} disabled={disabled}>
      <SelectPrimitive.Trigger
        id={id}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-input border border-border bg-surface text-sm text-text',
          size === 'sm' ? 'h-8.5 px-3' : 'h-10 px-3.5',
          'shadow-xs transition-colors hover:border-border-strong',
          'focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-ring/25',
          'disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70',
          'data-[placeholder]:text-faint',
          invalid && 'border-danger focus:border-danger focus:outline-danger/20',
          className
        )}
      >
        <span className="truncate">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon>
          <ChevronDown className="size-4 text-faint" aria-hidden />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align={align}
          sideOffset={6}
          className={cn(
            'z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-border bg-surface shadow-lg',
            'data-[state=open]:animate-slide-up'
          )}
        >
          <SelectPrimitive.Viewport className="p-1.5">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className={cn(
                  'flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-text outline-none',
                  'data-[highlighted]:bg-surface-2 data-[state=checked]:font-medium'
                )}
              >
                {option.icon && <option.icon className="size-4 text-muted" aria-hidden />}
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="ml-auto">
                  <Check className="size-4 text-primary" aria-hidden />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

import { Switch as SwitchPrimitive } from 'radix-ui';
import { cn } from '@/lib/cn';

export function Switch({ className, label, description, id, ...props }) {
  const toggle = (
    <SwitchPrimitive.Root
      id={id}
      className={cn(
        'relative h-6 w-10.5 shrink-0 cursor-pointer rounded-full bg-surface-3 transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'data-[state=checked]:bg-primary',
        'disabled:cursor-not-allowed disabled:opacity-55',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'block size-4.5 translate-x-1 rounded-full bg-white shadow-sm transition-transform',
          'data-[state=checked]:translate-x-5'
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!label) return toggle;
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-sm font-medium text-text">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] text-muted">{description}</span>}
      </label>
      {toggle}
    </div>
  );
}

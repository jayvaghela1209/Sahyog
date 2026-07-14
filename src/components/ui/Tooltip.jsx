import { Tooltip as TooltipPrimitive } from 'radix-ui';
import { cn } from '@/lib/cn';

/** <Tooltip content="Delete event"><IconButton …/></Tooltip> */
export function Tooltip({ content, side = 'top', align = 'center', className, children }) {
  if (!content) return children;
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          align={align}
          sideOffset={6}
          className={cn(
            'z-50 max-w-64 rounded-lg bg-text px-2.5 py-1.5 text-xs font-medium text-bg shadow-sm',
            'data-[state=delayed-open]:animate-slide-up',
            className
          )}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

import { ScrollArea as ScrollAreaPrimitive } from 'radix-ui';
import { cn } from '@/lib/cn';

export function ScrollArea({ className, children, maxHeight, ...props }) {
  return (
    <ScrollAreaPrimitive.Root type="hover" className={cn('overflow-hidden', className)} {...props}>
      <ScrollAreaPrimitive.Viewport className="size-full" style={maxHeight ? { maxHeight } : undefined}>
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar
        orientation="vertical"
        className="flex w-2 touch-none select-none p-0.5"
      >
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-border-strong" />
      </ScrollAreaPrimitive.Scrollbar>
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

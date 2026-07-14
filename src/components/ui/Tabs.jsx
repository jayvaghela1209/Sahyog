import { Tabs as TabsPrimitive } from 'radix-ui';
import { cn } from '@/lib/cn';

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

/**
 * variant "line": underlined nav tabs. variant "pill": segmented control style.
 * items: [{ value, label, icon?, count? }]
 */
export function TabsList({ items = [], variant = 'line', className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn(
        variant === 'line'
          ? 'flex gap-1 overflow-x-auto border-b border-border no-scrollbar'
          : 'inline-flex gap-1 rounded-xl bg-surface-2 p-1',
        className
      )}
      {...props}
    >
      {items.map((item) => (
        <TabsPrimitive.Trigger
          key={item.value}
          value={item.value}
          className={cn(
            'inline-flex shrink-0 items-center gap-2 text-sm font-medium outline-none transition-colors',
            'focus-visible:outline-2 focus-visible:outline-offset--2 focus-visible:outline-ring',
            variant === 'line'
              ? cn(
                  '-mb-px border-b-2 border-transparent px-3.5 py-2.5 text-muted',
                  'hover:text-text data-[state=active]:border-primary data-[state=active]:text-primary'
                )
              : cn(
                  'rounded-[10px] px-3.5 py-1.5 text-muted',
                  'hover:text-text data-[state=active]:bg-surface data-[state=active]:text-text data-[state=active]:shadow-xs'
                )
          )}
        >
          {item.icon && <item.icon className="size-4" aria-hidden />}
          {item.label}
          {item.count != null && (
            <span className="rounded-full bg-surface-3 px-1.5 py-0.5 stat-figure text-[11px] leading-none text-muted">
              {item.count}
            </span>
          )}
        </TabsPrimitive.Trigger>
      ))}
    </TabsPrimitive.List>
  );
}

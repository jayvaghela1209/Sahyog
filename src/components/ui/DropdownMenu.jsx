import { DropdownMenu as MenuPrimitive } from 'radix-ui';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export const DropdownMenu = MenuPrimitive.Root;
export const DropdownMenuTrigger = MenuPrimitive.Trigger;

export function DropdownMenuContent({ className, sideOffset = 6, align = 'end', ...props }) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        sideOffset={sideOffset}
        align={align}
        className={cn(
          'z-50 min-w-48 rounded-xl border border-border bg-surface p-1.5 shadow-lg',
          'data-[state=open]:animate-slide-up',
          className
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}

export function DropdownMenuItem({ className, icon: Icon, destructive = false, children, ...props }) {
  return (
    <MenuPrimitive.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none transition-colors',
        destructive
          ? 'text-danger data-[highlighted]:bg-danger-soft'
          : 'text-text data-[highlighted]:bg-surface-2',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className
      )}
      {...props}
    >
      {Icon && <Icon className={cn('size-4', destructive ? 'text-danger' : 'text-muted')} aria-hidden />}
      {children}
    </MenuPrimitive.Item>
  );
}

export function DropdownMenuCheckboxItem({ className, checked, onCheckedChange, children, ...props }) {
  return (
    <MenuPrimitive.CheckboxItem
      checked={checked}
      onCheckedChange={onCheckedChange}
      className={cn(
        'flex cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-text outline-none',
        'data-[highlighted]:bg-surface-2',
        className
      )}
      {...props}
    >
      <span className="flex size-4 items-center justify-center rounded border border-border-strong bg-surface">
        <MenuPrimitive.ItemIndicator>
          <Check className="size-3 text-primary" aria-hidden />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export function DropdownMenuLabel({ className, ...props }) {
  return (
    <MenuPrimitive.Label
      className={cn('px-2.5 pb-1 pt-2 text-xs font-medium uppercase tracking-wide text-faint', className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({ className, ...props }) {
  return <MenuPrimitive.Separator className={cn('mx-1 my-1.5 h-px bg-border', className)} {...props} />;
}

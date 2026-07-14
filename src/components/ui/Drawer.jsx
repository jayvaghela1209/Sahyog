import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { IconButton } from './Button';

const sideStyles = {
  right:
    'inset-y-0 right-0 h-full w-full max-w-md border-l data-[state=open]:animate-drawer-in-right data-[state=closed]:animate-drawer-out-right',
  left:
    'inset-y-0 left-0 h-full w-full max-w-xs border-r data-[state=open]:animate-drawer-in-left data-[state=closed]:animate-drawer-out-left',
  bottom:
    'inset-x-0 bottom-0 max-h-[88vh] w-full rounded-t-dialog border-t data-[state=open]:animate-drawer-in-bottom data-[state=closed]:animate-drawer-out-bottom',
};

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export function DrawerContent({ className, side = 'right', children, ...props }) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          'fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]',
          'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out'
        )}
      />
      <DialogPrimitive.Content
        className={cn(
          'fixed z-50 flex flex-col overflow-hidden border-border bg-surface shadow-lg',
          sideStyles[side],
          className
        )}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DrawerHeader({ title, description, className, children }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 border-b border-border p-5', className)}>
      <div className="min-w-0">
        <DialogPrimitive.Title className="font-heading text-base font-bold text-text">
          {title}
        </DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description className="mt-0.5 text-sm text-muted">
            {description}
          </DialogPrimitive.Description>
        ) : (
          <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
        )}
        {children}
      </div>
      <DialogPrimitive.Close asChild>
        <IconButton label="Close" size="icon-sm" className="-mr-1 -mt-1 shrink-0">
          <X className="size-4" aria-hidden />
        </IconButton>
      </DialogPrimitive.Close>
    </div>
  );
}

export function DrawerBody({ className, ...props }) {
  return <div className={cn('min-h-0 flex-1 overflow-y-auto p-5', className)} {...props} />;
}

export function DrawerFooter({ className, ...props }) {
  return (
    <div className={cn('flex items-center justify-end gap-3 border-t border-border bg-surface-2/60 p-4 px-5', className)} {...props} />
  );
}

import { cn } from '@/lib/cn';

export function Label({ className, required, children, ...props }) {
  return (
    <label className={cn('mb-1.5 block text-[13px] font-medium text-text', className)} {...props}>
      {children}
      {required && (
        <span className="ml-0.5 text-danger" aria-hidden>
          *
        </span>
      )}
    </label>
  );
}

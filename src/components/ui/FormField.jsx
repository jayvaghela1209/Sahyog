import { useId } from 'react';
import { Controller } from 'react-hook-form';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Label } from './Label';

/**
 * Standard form row: label + control + hint + animated inline error.
 *
 * Two usage modes:
 *  - register mode: <FormField label="Email" error={errors.email}>{(id, invalid) => <Input id={id} invalid={invalid} {...register('email')} />}</FormField>
 *  - controller mode (Radix inputs): <FormField control={control} name="cause" label="Cause">{(field, id, invalid) => <Select ... />}</FormField>
 */
export function FormField({ label, hint, error, required, className, control, name, children }) {
  const id = useId();
  const errorMessage = error?.message ?? (typeof error === 'string' ? error : null);

  const renderBody = (controlNode, message) => (
    <div className={cn('w-full', className)}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      {controlNode}
      <AnimatePresence initial={false}>
        {message ? (
          <motion.p
            key="error"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-1.5 flex items-center gap-1.5 text-[13px] text-danger"
            role="alert"
          >
            <CircleAlert className="size-3.5 shrink-0" aria-hidden />
            {message}
          </motion.p>
        ) : hint ? (
          <p key="hint" className="mt-1.5 text-[13px] text-faint">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  );

  if (control && name) {
    return (
      <Controller
        control={control}
        name={name}
        render={({ field, fieldState }) =>
          renderBody(
            children(field, id, Boolean(fieldState.error)),
            fieldState.error?.message ?? errorMessage
          )
        }
      />
    );
  }

  return renderBody(children(id, Boolean(errorMessage)), errorMessage);
}

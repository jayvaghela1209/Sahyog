import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/date';
import { Calendar } from './Calendar';
import { Popover, PopoverContent, PopoverTrigger } from './Popover';

/** value: 'YYYY-MM-DD' string (or ISO). onChange receives 'YYYY-MM-DD'. */
export function DatePicker({ value, onChange, placeholder = 'Pick a date', disablePast = false, invalid, id, className }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          aria-invalid={invalid || undefined}
          className={cn(
            'flex h-10 w-full items-center gap-2.5 rounded-input border border-border bg-surface px-3.5 text-sm',
            'shadow-xs transition-colors hover:border-border-strong',
            'focus:border-primary focus:outline-2 focus:outline-offset-0 focus:outline-ring/25',
            value ? 'text-text' : 'text-faint',
            invalid && 'border-danger',
            className
          )}
        >
          <CalendarDays className="size-4 shrink-0 text-faint" aria-hidden />
          {value ? formatDate(value) : placeholder}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <Calendar
          value={value}
          disablePast={disablePast}
          onSelect={(iso) => {
            onChange(iso);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

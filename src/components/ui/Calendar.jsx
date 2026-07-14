import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dayjs } from '@/lib/date';
import { cn } from '@/lib/cn';
import { IconButton } from './Button';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function monthGrid(month) {
  const start = month.startOf('month');
  // dayjs: 0 = Sunday. Convert to Monday-first offset.
  const offset = (start.day() + 6) % 7;
  const days = [];
  for (let i = 0; i < offset; i += 1) days.push(null);
  for (let d = 1; d <= month.daysInMonth(); d += 1) days.push(start.date(d));
  return days;
}

/**
 * Month calendar grid. `markers` maps 'YYYY-MM-DD' → { count, tone? } to dot dates
 * (used for event calendars); `onSelect` makes days clickable.
 */
export function Calendar({ value, onSelect, markers = {}, initialMonth, disablePast = false, className }) {
  const [month, setMonth] = useState(() => dayjs(initialMonth ?? value ?? undefined).startOf('month'));
  const today = dayjs();

  return (
    <div className={cn('w-full select-none', className)}>
      <div className="mb-3 flex items-center justify-between">
        <p className="font-heading text-sm font-bold text-text">{month.format('MMMM YYYY')}</p>
        <div className="flex gap-1">
          <IconButton label="Previous month" size="icon-sm" onClick={() => setMonth((m) => m.subtract(1, 'month'))}>
            <ChevronLeft className="size-4" aria-hidden />
          </IconButton>
          <IconButton label="Next month" size="icon-sm" onClick={() => setMonth((m) => m.add(1, 'month'))}>
            <ChevronRight className="size-4" aria-hidden />
          </IconButton>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((wd) => (
          <span key={wd} className="pb-1 text-center text-[11px] font-medium uppercase tracking-wide text-faint">
            {wd}
          </span>
        ))}
        {monthGrid(month).map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;
          const iso = day.format('YYYY-MM-DD');
          const marker = markers[iso];
          const isToday = day.isSame(today, 'day');
          const isSelected = value && day.isSame(dayjs(value), 'day');
          const disabled = disablePast && day.isBefore(today, 'day');

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled || !onSelect}
              onClick={() => onSelect?.(iso)}
              aria-label={day.format('D MMMM YYYY')}
              aria-pressed={isSelected || undefined}
              className={cn(
                'relative flex aspect-square flex-col items-center justify-center rounded-lg stat-figure text-[13px] transition-colors',
                onSelect && !disabled && 'cursor-pointer hover:bg-surface-2',
                disabled && 'opacity-35',
                isToday && !isSelected && 'font-bold text-primary',
                isSelected ? 'bg-primary font-semibold text-primary-fg shadow-sm' : 'text-text'
              )}
            >
              {day.date()}
              {marker && (
                <span
                  className={cn(
                    'absolute bottom-1 size-1 rounded-full',
                    isSelected ? 'bg-primary-fg' : marker.tone === 'accent' ? 'bg-accent' : 'bg-primary'
                  )}
                  aria-hidden
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

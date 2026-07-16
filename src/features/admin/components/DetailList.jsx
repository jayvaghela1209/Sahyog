import { cn } from '@/lib/cn';

/**
 * Key/value rows for detail dialogs. items: [{ label, value }] — rows with
 * nullish/empty values are skipped so callers can pass raw entity fields.
 */
export function DetailList({ items = [], className }) {
  const rows = items.filter((item) => item.value != null && item.value !== '' && item.value !== false);
  return (
    <dl className={cn('divide-y divide-border', className)}>
      {rows.map((item) => (
        <div key={item.label} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:gap-6">
          <dt className="w-40 shrink-0 text-[13px] font-medium text-muted">{item.label}</dt>
          <dd className="min-w-0 flex-1 text-sm leading-relaxed text-text">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

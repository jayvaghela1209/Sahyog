import { cn } from '@/lib/cn';

const dotTones = {
  neutral: 'bg-faint',
  primary: 'bg-primary',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning-strong',
  info: 'bg-info',
};

/**
 * Vertical activity timeline.
 * items: [{ id, title, description?, meta?, tone?, icon? }]
 */
export function Timeline({ items = [], className }) {
  return (
    <ol className={cn('relative space-y-6', className)}>
      {items.map((item, index) => (
        <li key={item.id ?? index} className="relative flex gap-4">
          {index < items.length - 1 && (
            <span className="absolute left-[11px] top-7 h-[calc(100%+0.5rem)] w-px bg-border" aria-hidden />
          )}
          <span
            className={cn(
              'relative z-10 mt-1 flex size-6 shrink-0 items-center justify-center rounded-full ring-4 ring-surface',
              item.icon ? 'bg-surface-2 text-muted' : dotTones[item.tone ?? 'neutral']
            )}
          >
            {item.icon ? <item.icon className="size-3.5" aria-hidden /> : <span className="size-2 rounded-full bg-surface" />}
          </span>
          <div className="min-w-0 pb-1">
            <p className="text-sm font-medium text-text">{item.title}</p>
            {item.description && <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{item.description}</p>}
            {item.meta && <p className="mt-1 text-xs text-faint">{item.meta}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

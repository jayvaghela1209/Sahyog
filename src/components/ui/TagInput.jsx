import { useState } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Multi-select chips. If `suggestions` is provided, clicking a suggestion adds it;
 * typing + Enter adds free-form values (unless `restrict` is true).
 */
export function TagInput({
  value = [],
  onChange,
  suggestions = [],
  placeholder = 'Add…',
  restrict = false,
  invalid,
  id,
  className,
}) {
  const [draft, setDraft] = useState('');
  const available = suggestions.filter((s) => !value.includes(s));

  const add = (tag) => {
    const clean = tag.trim();
    if (!clean || value.includes(clean)) return;
    onChange([...value, clean]);
    setDraft('');
  };

  const remove = (tag) => onChange(value.filter((t) => t !== tag));

  return (
    <div className={className}>
      <div
        className={cn(
          'flex min-h-10 flex-wrap items-center gap-1.5 rounded-input border border-border bg-surface px-2.5 py-1.5',
          'shadow-xs transition-colors focus-within:border-primary focus-within:outline-2 focus-within:outline-offset-0 focus-within:outline-ring/25',
          invalid && 'border-danger'
        )}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary"
          >
            {tag}
            <button
              type="button"
              onClick={() => remove(tag)}
              aria-label={`Remove ${tag}`}
              className="rounded-full p-0.5 hover:bg-primary/10"
            >
              <X className="size-3" aria-hidden />
            </button>
          </span>
        ))}
        {!restrict && (
          <input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                add(draft);
              } else if (e.key === 'Backspace' && !draft && value.length) {
                remove(value[value.length - 1]);
              }
            }}
            placeholder={value.length ? '' : placeholder}
            className="min-w-24 flex-1 bg-transparent py-0.5 text-sm text-text outline-none placeholder:text-faint"
          />
        )}
      </div>
      {available.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {available.slice(0, 10).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => add(suggestion)}
              className={cn(
                'rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs text-muted',
                'transition-colors hover:border-primary hover:text-primary'
              )}
            >
              + {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';

/** items: [{ label, to? }] — last item is the current page. */
export function Breadcrumbs({ items = [], className }) {
  if (!items.length) return null;
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1.5 text-[13px]', className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {index > 0 && <ChevronRight className="size-3.5 text-faint" aria-hidden />}
            {isLast || !item.to ? (
              <span className={cn(isLast ? 'font-medium text-text' : 'text-muted')} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </span>
            ) : (
              <Link to={item.to} className="text-muted transition-colors hover:text-text">
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

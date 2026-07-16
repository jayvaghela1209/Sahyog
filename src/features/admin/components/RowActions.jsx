import { MoreHorizontal } from 'lucide-react';
import { IconButton } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';

/**
 * Standard per-row overflow menu for admin tables.
 * items: [{ label, icon, onSelect, destructive?, hidden?, separatorBefore? }]
 */
export function RowActions({ items = [], label = 'Row actions' }) {
  const visible = items.filter((item) => !item.hidden);
  if (!visible.length) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={label} size="icon-sm" onClick={(e) => e.stopPropagation()}>
          <MoreHorizontal className="size-4" aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
        {visible.map((item) => (
          <div key={item.label} className="contents">
            {item.separatorBefore && <DropdownMenuSeparator />}
            <DropdownMenuItem icon={item.icon} destructive={item.destructive} onSelect={item.onSelect}>
              {item.label}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

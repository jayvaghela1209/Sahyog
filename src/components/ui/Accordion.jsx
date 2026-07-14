import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * FAQ-style accordion. items: [{ id, title, content }]
 * Single-open by default; framer-motion height animation.
 */
export function Accordion({ items = [], defaultOpen = null, className }) {
  const [openId, setOpenId] = useState(defaultOpen);

  return (
    <div className={cn('divide-y divide-border rounded-card border border-border bg-surface shadow-xs', className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className={cn(
                'flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6',
                'text-[15px] font-medium text-text transition-colors hover:bg-surface-2/60',
                'focus-visible:outline-2 focus-visible:outline-offset--2 focus-visible:outline-ring'
              )}
            >
              {item.title}
              <ChevronDown
                className={cn('size-4 shrink-0 text-faint transition-transform duration-200', isOpen && 'rotate-180')}
                aria-hidden
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-5 text-sm leading-relaxed text-muted sm:px-6">{item.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

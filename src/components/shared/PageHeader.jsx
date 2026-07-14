import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

/** Standard page top: breadcrumbs, title + description, action buttons. */
export function PageHeader({ title, description, breadcrumbs, actions, className, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn('mb-6 sm:mb-8', className)}
    >
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} className="mb-3" />}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold sm:text-2xl">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
      {children}
    </motion.div>
  );
}

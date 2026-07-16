import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

/** Consistent marketing section container. */
export function Section({ className, children, tinted = false, id }) {
  return (
    <section id={id} className={cn(tinted && 'bg-surface', className)}>
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24">{children}</div>
    </section>
  );
}

/** Eyebrow + headline + lead, optionally centered. */
export function SectionHeading({ eyebrow, title, lead, centered = true, className }) {
  return (
    <Reveal className={cn('max-w-2xl', centered && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>
      )}
      <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
      {lead && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{lead}</p>}
    </Reveal>
  );
}

/** Scroll-into-view animation wrapper. */
export function Reveal({ children, delay = 0, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

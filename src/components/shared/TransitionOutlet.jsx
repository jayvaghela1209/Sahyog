import { Suspense } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { PageSkeleton } from './PageSkeleton';

/**
 * Animated route transitions. useOutlet() (not <Outlet/>) so AnimatePresence
 * can hold the previous route's element during its exit animation. Suspense
 * covers lazy page chunks with a skeleton.
 */
export function TransitionOutlet() {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-full"
      >
        <Suspense fallback={<PageSkeleton />}>{outlet}</Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

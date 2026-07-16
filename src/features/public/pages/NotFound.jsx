import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowLeft, Compass } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-20">
      <div className="text-center">
        <motion.p
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="stat-figure bg-gradient-to-b from-primary to-primary/30 bg-clip-text text-[7rem] font-bold leading-none text-transparent sm:text-[9rem]"
        >
          404
        </motion.p>
        <h1 className="mt-2 text-2xl font-extrabold">This page wandered off</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          The page you're looking for doesn't exist or has moved. Let's get you back to something useful.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link to={PATHS.home}>
              <ArrowLeft className="size-4" aria-hidden />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to={PATHS.explore}>
              <Compass className="size-4" aria-hidden />
              Explore the demo
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

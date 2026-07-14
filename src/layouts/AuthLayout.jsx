import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { BadgeCheck, HeartHandshake, TrendingUp } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { Brand } from '@/components/shared/Brand';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { TransitionOutlet } from '@/components/shared/TransitionOutlet';

const PANEL_POINTS = [
  { icon: HeartHandshake, text: '48,000+ volunteer hours tracked and verified' },
  { icon: BadgeCheck, text: 'Tamper-proof certificates with public verification' },
  { icon: TrendingUp, text: 'CSR reporting aligned with Section 135 compliance' },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12 dark:bg-surface-2 hc:border-r">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(600px circle at 20% 20%, rgba(176,141,43,0.35), transparent 60%), radial-gradient(700px circle at 85% 80%, rgba(255,255,255,0.12), transparent 55%)',
          }}
        />
        <Brand className="relative" textClassName="text-white dark:text-text" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative max-w-md"
        >
          <h1 className="font-heading text-3xl font-extrabold leading-tight text-white dark:text-text">
            Volunteering and CSR, on one trusted platform.
          </h1>
          <ul className="mt-8 space-y-4">
            {PANEL_POINTS.map((point) => (
              <li key={point.text} className="flex items-center gap-3 text-[15px] text-white/85 dark:text-muted">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 dark:bg-surface-3">
                  <point.icon className="size-4.5 text-white dark:text-primary" aria-hidden />
                </span>
                {point.text}
              </li>
            ))}
          </ul>
        </motion.div>
        <p className="relative text-sm text-white/60 dark:text-faint">
          “Sahayog turned our scattered volunteering programs into one accountable system.”
          <span className="mt-1 block text-white/80 dark:text-muted">— CSR Head, Veridian Technologies</span>
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col">
        <div className="flex items-center justify-between p-4 sm:p-6 lg:justify-end">
          <Brand className="lg:hidden" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to={PATHS.home} className="text-sm font-medium text-muted transition-colors hover:text-text">
              Back to site
            </Link>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-6">
          <div className="w-full max-w-md">
            <TransitionOutlet />
          </div>
        </div>
      </div>
    </div>
  );
}

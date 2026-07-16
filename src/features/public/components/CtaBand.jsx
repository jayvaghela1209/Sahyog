import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { Button } from '@/components/ui/Button';
import { Reveal } from './Section';

export function CtaBand({
  title = 'Ready to make impact measurable?',
  lead = 'Join thousands of volunteers, hundreds of NGOs and India’s most thoughtful CSR teams.',
  primaryLabel = 'Explore the live demo',
  primaryTo = PATHS.explore,
  secondaryLabel = 'Create an account',
  secondaryTo = PATHS.signup,
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6">
      <Reveal>
        <div className="relative overflow-hidden rounded-card bg-primary px-6 py-14 text-center shadow-lg sm:px-12 dark:bg-surface-2 hc:border-2">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(500px circle at 15% 0%, rgba(176,141,43,0.35), transparent 55%), radial-gradient(600px circle at 90% 100%, rgba(255,255,255,0.12), transparent 55%)',
            }}
          />
          <h2 className="relative mx-auto max-w-2xl font-heading text-3xl font-extrabold leading-tight text-white sm:text-4xl dark:text-text">
            {title}
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-white/80 dark:text-muted">{lead}</p>
          <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="accent" size="lg">
              <Link to={primaryTo}>
                {primaryLabel}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="border border-white/30 bg-white/10 text-white hover:bg-white/20 dark:border-border dark:bg-surface dark:text-text dark:hover:bg-surface-3"
            >
              <Link to={secondaryTo}>{secondaryLabel}</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

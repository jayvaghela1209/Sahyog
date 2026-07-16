import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, Quote } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section, SectionHeading, Reveal } from './Section';
import { CtaBand } from './CtaBand';

/**
 * Shared template for the For-Volunteers / For-NGOs / For-Companies pages.
 * config: { badge, headline, headlineAccent, lead, primaryCta:{label,to},
 *   secondaryCta:{label,to}, heroPoints[], steps[], benefits:[{icon,title,description}],
 *   testimonial:{quote,name,role}, cta:{title,lead} }
 */
export function RoleLanding({ config }) {
  return (
    <div>
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(700px circle at 85% -10%, var(--primary-soft), transparent 60%), radial-gradient(500px circle at 5% 50%, var(--accent-soft), transparent 55%)',
          }}
        />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Badge tone="primary" className="mb-5">
                {config.badge}
              </Badge>
              <h1 className="text-4xl font-extrabold leading-[1.1] sm:text-5xl">
                {config.headline} <span className="text-primary">{config.headlineAccent}</span>
              </h1>
              <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">{config.lead}</p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="lg">
                  <Link to={config.primaryCta.to}>
                    {config.primaryCta.label}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link to={config.secondaryCta.to}>{config.secondaryCta.label}</Link>
                </Button>
              </div>
            </motion.div>
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
            >
              {config.heroPoints.map((point) => (
                <li key={point} className="flex items-center gap-1.5 text-[13px] text-muted">
                  <BadgeCheck className="size-4 text-success" aria-hidden />
                  {point}
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </div>

      {/* Steps */}
      <Section tinted>
        <SectionHeading eyebrow="How it works" title={config.stepsTitle} />
        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {config.steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.07}>
              <li className="h-full">
                <Card className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft">
                      <step.icon className="size-5 text-primary" aria-hidden />
                    </span>
                    <span className="stat-figure text-3xl font-bold text-surface-3 select-none">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                </Card>
              </li>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* Benefits */}
      <Section>
        <SectionHeading eyebrow="Why Sahayog" title={config.benefitsTitle} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {config.benefits.map((benefit, index) => (
            <Reveal key={benefit.title} delay={(index % 3) * 0.06}>
              <Card interactive className="h-full p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent-soft">
                  <benefit.icon className="size-5 text-accent" aria-hidden />
                </span>
                <h3 className="mt-4 text-[15px] font-bold">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{benefit.description}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Testimonial */}
      <Section tinted>
        <Reveal className="mx-auto max-w-2xl">
          <Card elevated className="p-8 text-center sm:p-10">
            <Quote className="mx-auto size-7 text-accent" aria-hidden />
            <blockquote className="mt-5 text-lg font-medium leading-relaxed text-text">
              “{config.testimonial.quote}”
            </blockquote>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Avatar name={config.testimonial.name} seed={config.testimonial.name} size="sm" />
              <div className="text-left">
                <p className="text-sm font-semibold text-text">{config.testimonial.name}</p>
                <p className="text-xs text-muted">{config.testimonial.role}</p>
              </div>
            </div>
          </Card>
        </Reveal>
      </Section>

      <CtaBand title={config.cta.title} lead={config.cta.lead} secondaryTo={config.primaryCta.to} secondaryLabel={config.primaryCta.label} />
    </div>
  );
}

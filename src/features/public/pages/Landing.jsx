import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  ArrowRight, Award, BadgeCheck, Briefcase, Building2, CalendarCheck, HeartHandshake,
  Search, ShieldCheck, TrendingUp, Users,
} from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { FEATURES, FAQS, PRICING_TIERS, TRUSTED_COMPANIES } from '@/data/content';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Section, SectionHeading, Reveal } from '../components/Section';
import { StatsBand } from '../components/StatsBand';
import { Testimonials } from '../components/Testimonials';
import { CtaBand } from '../components/CtaBand';

/** Pure-CSS dashboard preview — keeps recharts out of the landing chunk. */
function DashboardMock() {
  const bars = [42, 58, 46, 70, 62, 84, 78, 96];
  return (
    <div className="relative rounded-card border border-border bg-surface p-5 shadow-glow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-faint">Impact overview</p>
          <p className="font-heading text-sm font-bold text-text">Asha Kiran Foundation</p>
        </div>
        <Badge tone="success" dot>
          Verified
        </Badge>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: 'Hours', value: '1,284' },
          { label: 'Volunteers', value: '312' },
          { label: 'Rating', value: '4.8' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl bg-surface-2 p-3">
            <p className="stat-figure text-lg font-bold text-text">{stat.value}</p>
            <p className="text-[11px] text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-border p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted">Volunteer hours · last 8 weeks</p>
          <span className="flex items-center gap-1 text-xs font-semibold text-success">
            <TrendingUp className="size-3.5" aria-hidden />
            +23%
          </span>
        </div>
        <div className="mt-3 flex h-24 items-end gap-2">
          {bars.map((height, index) => (
            <motion.div
              key={index}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ delay: 0.35 + index * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 rounded-t-md bg-primary/80 last:bg-accent"
            />
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {[
          { icon: CalendarCheck, text: 'Beach Clean-up Marathon — 24 accepted', tone: 'text-primary bg-primary-soft' },
          { icon: Award, text: 'Certificate SAH-2026-8F3KQ issued', tone: 'text-success bg-success-soft' },
        ].map((row) => (
          <div key={row.text} className="flex items-center gap-2.5 rounded-xl border border-border px-3 py-2">
            <span className={`flex size-7 items-center justify-center rounded-lg ${row.tone}`}>
              <row.icon className="size-3.5" aria-hidden />
            </span>
            <p className="truncate text-xs text-muted">{row.text}</p>
          </div>
        ))}
      </div>

      {/* floating chip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.5 }}
        className="absolute -left-4 -top-4 hidden items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 shadow-card sm:flex"
      >
        <ShieldCheck className="size-4 text-success" aria-hidden />
        <span className="text-xs font-semibold text-text">Verification passed</span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.5 }}
        className="absolute -bottom-4 -right-3 hidden items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 shadow-card sm:flex"
      >
        <Users className="size-4 text-primary" aria-hidden />
        <span className="stat-figure text-xs font-semibold text-text">+38 applicants this week</span>
      </motion.div>
    </div>
  );
}

const ROLE_CARDS = [
  {
    icon: HeartHandshake,
    title: 'For volunteers',
    description: 'Find causes you love, apply in one click and build a verified record of your impact.',
    to: PATHS.forVolunteers,
    accent: 'bg-primary-soft text-primary',
  },
  {
    icon: Building2,
    title: 'For NGOs',
    description: 'Recruit reliable volunteers, run structured programs and unlock corporate funding.',
    to: PATHS.forNgos,
    accent: 'bg-accent-soft text-accent',
  },
  {
    icon: Briefcase,
    title: 'For companies',
    description: 'Run compliant CSR programs with real-time employee participation and clean reports.',
    to: PATHS.forCompanies,
    accent: 'bg-success-soft text-success',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const [verifyCode, setVerifyCode] = useState('');

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(800px circle at 80% -10%, var(--primary-soft), transparent 60%), radial-gradient(600px circle at 0% 30%, var(--accent-soft), transparent 55%)',
          }}
        />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-2">
          <div>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Badge tone="primary" className="mb-5">
                <BadgeCheck className="size-3.5" aria-hidden />
                Trusted volunteering & CSR infrastructure
              </Badge>
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Where volunteering meets{' '}
                <span className="relative whitespace-nowrap text-primary">
                  accountability
                  <span className="absolute inset-x-0 -bottom-1 h-[6px] rounded-full bg-accent/40" aria-hidden />
                </span>
                .
              </h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                Sahayog connects volunteers, NGOs and companies on one platform — with verified profiles,
                tracked hours, tamper-proof certificates and CSR reports your auditor will love.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Button asChild size="lg">
                <Link to={PATHS.explore}>
                  Explore the live demo
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link to={PATHS.howItWorks}>See how it works</Link>
              </Button>
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-5 text-[13px] text-faint"
            >
              Free for volunteers · No credit card required
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-md lg:max-w-none"
          >
            <DashboardMock />
          </motion.div>
        </div>

        {/* Logo cloud */}
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
          <Reveal>
            <p className="text-center text-xs font-medium uppercase tracking-widest text-faint">
              Trusted by CSR teams at
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
              {TRUSTED_COMPANIES.map((name) => (
                <span key={name} className="font-heading text-lg font-bold tracking-tight text-faint/80">
                  {name}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <StatsBand />

      {/* ---------- Features ---------- */}
      <Section>
        <SectionHeading
          eyebrow="Platform"
          title="Everything the impact ecosystem needs"
          lead="One system of record for discovery, participation, proof and reporting — designed with the polish of modern SaaS."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.slice(0, 6).map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.05}>
              <Card interactive className="h-full p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft">
                  <feature.icon className="size-5 text-primary" aria-hidden />
                </span>
                <h3 className="mt-4 text-[15px] font-bold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{feature.description}</p>
              </Card>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 text-center">
          <Button asChild variant="link">
            <Link to={PATHS.features}>
              See all features
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </Reveal>
      </Section>

      {/* ---------- Roles ---------- */}
      <Section tinted>
        <SectionHeading
          eyebrow="Who it's for"
          title="Three sides, one ecosystem"
          lead="Volunteers bring time, NGOs bring programs, companies bring resources. Sahayog makes the whole loop accountable."
        />
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {ROLE_CARDS.map((role, index) => (
            <Reveal key={role.title} delay={index * 0.07}>
              <Link to={role.to} className="group block h-full">
                <Card interactive className="flex h-full flex-col p-7">
                  <span className={`flex size-12 items-center justify-center rounded-2xl ${role.accent}`}>
                    <role.icon className="size-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{role.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{role.description}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Learn more
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ---------- Certificate verification teaser ---------- */}
      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-accent">Trust, built in</p>
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">
              Every certificate is verifiable. By anyone. Instantly.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Employers, universities and auditors can validate any Sahayog certificate with its unique code —
              no login required. Proof of service stops being a screenshot.
            </p>
            <form
              className="mt-7 flex max-w-md gap-2.5"
              onSubmit={(event) => {
                event.preventDefault();
                navigate(verifyCode.trim() ? PATHS.verifyCode(verifyCode.trim().toUpperCase()) : PATHS.verify);
              }}
            >
              <Input
                icon={Search}
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                placeholder="Enter a code, e.g. SAH-2026-8F3KQ"
                aria-label="Certificate code"
                className="stat-figure"
              />
              <Button type="submit">Verify</Button>
            </form>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="relative mx-auto max-w-sm">
              <div className="rounded-card border-2 border-primary/20 bg-surface p-7 shadow-card">
                <div className="rounded-xl border border-dashed border-accent/50 p-6 text-center">
                  <Award className="mx-auto size-9 text-accent" aria-hidden />
                  <p className="mt-3 font-heading text-xs font-bold uppercase tracking-widest text-muted">
                    Certificate of Volunteering
                  </p>
                  <p className="mt-2 font-heading text-xl font-extrabold text-text">Aarav Sharma</p>
                  <p className="mt-1 text-xs text-muted">Beach Clean-up Marathon · 6 hours</p>
                  <p className="stat-figure mt-4 rounded-lg bg-surface-2 py-2 text-sm font-bold tracking-widest text-primary">
                    SAH-2026-8F3KQ
                  </p>
                </div>
              </div>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="absolute -right-3 -top-3 flex items-center gap-1.5 rounded-full bg-success px-3 py-1.5 text-xs font-bold text-white shadow-card"
              >
                <BadgeCheck className="size-4" aria-hidden />
                Verified
              </motion.div>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ---------- Testimonials ---------- */}
      <Section tinted>
        <SectionHeading
          eyebrow="Loved by the ecosystem"
          title="Impact teams do their best work here"
        />
        <div className="mt-12">
          <Testimonials />
        </div>
      </Section>

      {/* ---------- Pricing teaser ---------- */}
      <Section>
        <SectionHeading
          eyebrow="Pricing"
          title="Start free. Scale when you're ready."
          lead="Volunteers ride free forever. NGOs and companies pay only for scale."
        />
        <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-3">
          {PRICING_TIERS.map((tier, index) => (
            <Reveal key={tier.name} delay={index * 0.07}>
              <Card
                className={`h-full p-6 text-center ${tier.highlighted ? 'border-primary shadow-glow' : ''}`}
                elevated={tier.highlighted}
              >
                <p className="text-sm font-semibold text-muted">{tier.name}</p>
                <p className="stat-figure mt-3 text-3xl font-bold text-text">{tier.price}</p>
                <p className="text-xs text-faint">{tier.period}</p>
                <Button asChild variant={tier.highlighted ? 'primary' : 'secondary'} size="sm" className="mt-5 w-full">
                  <Link to={PATHS.pricing}>{tier.cta}</Link>
                </Button>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ---------- FAQ teaser ---------- */}
      <Section tinted>
        <SectionHeading eyebrow="FAQs" title="Questions, answered" />
        <Reveal className="mx-auto mt-10 max-w-2xl">
          <Accordion items={FAQS.slice(0, 4)} defaultOpen="faq-1" />
          <p className="mt-6 text-center">
            <Button asChild variant="link">
              <Link to={PATHS.faqs}>
                View all FAQs
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
          </p>
        </Reveal>
      </Section>

      <CtaBand />
    </div>
  );
}

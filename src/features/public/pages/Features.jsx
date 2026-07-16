import { Link } from 'react-router';
import { ArrowRight, BadgeCheck, FileCheck2, LineChart } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { FEATURES } from '@/data/content';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Section, SectionHeading, Reveal } from '../components/Section';
import { CtaBand } from '../components/CtaBand';

const SPOTLIGHTS = [
  {
    icon: BadgeCheck,
    eyebrow: 'Trust layer',
    title: 'Verification that means something',
    description:
      'NGO documents are validated before the badge appears. Certificates carry unique codes resolvable by anyone, anywhere. Attendance is recorded per event, per volunteer — so every number on a report traces back to a real moment of service.',
    points: ['Document-checked NGO badges', 'Publicly verifiable certificates', 'Event-level attendance trails'],
  },
  {
    icon: FileCheck2,
    eyebrow: 'Compliance',
    title: 'CSR reporting without the year-end scramble',
    description:
      'Donations, campaigns and employee hours accumulate into a live ledger. When the quarter closes, your Section-135-aligned report is one click — not three weeks of spreadsheet archaeology.',
    points: ['Live CSR spend ledger', 'Quarterly reports in one click', 'Schedule VII-aligned categories'],
  },
  {
    icon: LineChart,
    eyebrow: 'Insight',
    title: 'Dashboards every stakeholder actually reads',
    description:
      'Volunteers watch their hours compound. NGOs see fill rates and applicant pipelines. CSR heads track utilisation against budget. The same trustworthy data, shaped for each audience.',
    points: ['Role-specific analytics', 'Beautiful, exportable charts', 'Leaderboards and milestones'],
  },
];

export default function Features() {
  return (
    <div>
      <Section className="pb-0">
        <SectionHeading
          eyebrow="Features"
          title="A complete operating system for social impact"
          lead="From the first application to the final compliance report — every step is designed, connected and verifiable."
        />
      </Section>

      <Section>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={(index % 3) * 0.06}>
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
      </Section>

      {SPOTLIGHTS.map((spotlight, index) => (
        <Section key={spotlight.title} tinted={index % 2 === 0}>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal className={index % 2 === 1 ? 'lg:order-2' : ''}>
              <p className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-accent">
                {spotlight.eyebrow}
              </p>
              <h2 className="text-3xl font-extrabold leading-tight">{spotlight.title}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">{spotlight.description}</p>
              <ul className="mt-6 space-y-2.5">
                {spotlight.points.map((point) => (
                  <li key={point} className="flex items-center gap-2.5 text-sm text-text">
                    <BadgeCheck className="size-4.5 shrink-0 text-success" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className={index % 2 === 1 ? 'lg:order-1' : ''}>
              <Card elevated className="p-8">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft">
                  <spotlight.icon className="size-7 text-accent" aria-hidden />
                </span>
                <div className="mt-6 space-y-3">
                  {spotlight.points.map((point, pointIndex) => (
                    <div key={point} className="flex items-center gap-3 rounded-xl border border-border p-3.5">
                      <Badge tone={pointIndex === 0 ? 'primary' : pointIndex === 1 ? 'accent' : 'success'} dot>
                        {String(pointIndex + 1).padStart(2, '0')}
                      </Badge>
                      <p className="text-sm font-medium text-text">{point}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </Reveal>
          </div>
        </Section>
      ))}

      <Section>
        <Reveal className="text-center">
          <Button asChild size="lg">
            <Link to={PATHS.explore}>
              Try every feature in the live demo
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </Reveal>
      </Section>

      <CtaBand />
    </div>
  );
}

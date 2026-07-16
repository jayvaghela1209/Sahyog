import { Link } from 'react-router';
import { ArrowRight, BadgeCheck, CircleCheck, FileCheck2, Landmark, ScrollText, ShieldCheck } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/Progress';
import { Section, SectionHeading, Reveal } from '../components/Section';
import { CtaBand } from '../components/CtaBand';

const PAIN_POINTS = [
  { title: 'Year-end spreadsheet archaeology', body: 'Reconstructing spend, partners and outcomes every March from emails and Excel.' },
  { title: 'Unverifiable partners', body: 'Funding NGOs on reputation and hope, with no structured diligence trail.' },
  { title: 'Invisible employee programs', body: 'Volunteering happens — but participation never makes it into the CSR narrative.' },
];

const SOLUTION_PILLARS = [
  {
    icon: Landmark,
    title: 'The CSR ledger',
    body: 'Every donation, campaign contribution and receipt in one live ledger — filterable, exportable, reconciliation-ready.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified partner network',
    body: 'Fund only document-verified NGOs with public ratings, program histories and impact data.',
  },
  {
    icon: FileCheck2,
    title: 'One-click compliance reports',
    body: 'Quarterly Section-135-aligned reports assembled from live activity — spend, hours, partners, outcomes.',
  },
  {
    icon: ScrollText,
    title: 'Schedule VII mapping',
    body: 'Every campaign and donation is tagged to recognised categories from day one, so disclosure writes itself.',
  },
];

const CHECKLIST = [
  'CSR committee & policy tracking',
  '2% net-profit commitment monitoring',
  'Verified implementation partners',
  'Fund utilisation with receipts',
  'Employee volunteering records',
  'Board-ready quarterly reports',
];

export default function CsrSolutions() {
  return (
    <div>
      <Section className="pb-8">
        <SectionHeading
          eyebrow="CSR Solutions"
          title="Section 135 compliance, minus the chaos"
          lead="Sahayog gives CSR teams a live system of record — so compliance becomes a by-product of running great programs, not a year-end project."
        />
        <Reveal className="mt-8 text-center">
          <Button asChild size="lg">
            <Link to={PATHS.explore}>
              Tour the corporate demo
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </Reveal>
      </Section>

      <Section>
        <div className="grid gap-5 sm:grid-cols-3">
          {PAIN_POINTS.map((pain, index) => (
            <Reveal key={pain.title} delay={index * 0.07}>
              <Card className="h-full border-danger/20 bg-danger-soft/20 p-6">
                <Badge tone="danger" dot>
                  The old way
                </Badge>
                <h3 className="mt-3 text-[15px] font-bold">{pain.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{pain.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tinted>
        <SectionHeading eyebrow="The Sahayog way" title="Four pillars of painless compliance" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {SOLUTION_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.title} delay={(index % 2) * 0.07}>
              <Card interactive className="flex h-full gap-4 p-6">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft">
                  <pillar.icon className="size-6 text-primary" aria-hidden />
                </span>
                <div>
                  <h3 className="text-[15px] font-bold">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{pillar.body}</p>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-accent">Always audit-ready</p>
            <h2 className="text-3xl font-extrabold leading-tight">Your compliance checklist, continuously green</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Instead of assembling evidence once a year, Sahayog keeps every obligation visibly on track — and flags
              gaps while there's still time to close them.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-text">
                  <CircleCheck className="size-4.5 shrink-0 text-success" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <Card elevated className="p-7">
              <div className="flex items-center justify-between">
                <p className="font-heading text-sm font-bold text-text">FY26 CSR utilisation</p>
                <Badge tone="success" dot>
                  On track
                </Badge>
              </div>
              <p className="stat-figure mt-4 text-3xl font-bold text-text">₹1.62 Cr / ₹2.00 Cr</p>
              <ProgressBar value={81} className="mt-3" tone="success" />
              <div className="mt-6 space-y-3">
                {[
                  { label: 'Education programs', pct: 92 },
                  { label: 'Healthcare camps', pct: 78 },
                  { label: 'Environment drives', pct: 64 },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex justify-between text-[13px]">
                      <span className="text-muted">{row.label}</span>
                      <span className="stat-figure font-semibold text-text">{row.pct}%</span>
                    </div>
                    <ProgressBar value={row.pct} size="sm" />
                  </div>
                ))}
              </div>
              <p className="mt-5 flex items-center gap-1.5 text-xs text-faint">
                <BadgeCheck className="size-3.5 text-success" aria-hidden />
                Illustrative dashboard — explore the live version in the demo
              </p>
            </Card>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        title="Bring order to CSR this quarter"
        lead="See the full corporate workflow — campaigns, funding, employees and reports — in the interactive demo."
      />
    </div>
  );
}

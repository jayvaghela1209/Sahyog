import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Timeline } from '@/components/ui/Timeline';
import { COMPANY_VALUES } from '@/data/content';
import { Section, SectionHeading, Reveal } from '../components/Section';
import { StatsBand } from '../components/StatsBand';
import { CtaBand } from '../components/CtaBand';

const MILESTONES = [
  { id: 1, title: '2022 — The weekend experiment', description: 'Three friends build a spreadsheet-replacement for a Mumbai NGO drowning in volunteer WhatsApp groups.', tone: 'neutral' },
  { id: 2, title: '2023 — Sahayog launches publicly', description: '50 NGOs onboard in the first quarter. The verification badge ships and changes everything.', tone: 'primary' },
  { id: 3, title: '2024 — Corporate CSR arrives', description: 'The first Section-135 quarterly report is generated. CSR teams stop dreading March.', tone: 'primary' },
  { id: 4, title: '2025 — Verified certificates', description: 'Publicly verifiable certificate codes launch — screenshot-proof ends for 8,000+ volunteers.', tone: 'success' },
  { id: 5, title: '2026 — The ecosystem compounds', description: '48,000+ verified hours, 650+ NGOs, ₹42 Cr+ deployed. And we are just getting started.', tone: 'success' },
];

const TEAM = [
  { name: 'Priya Nair', role: 'Co-founder & CEO' },
  { name: 'Arjun Malhotra', role: 'Co-founder & CTO' },
  { name: 'Meera Krishnan', role: 'Head of NGO Partnerships' },
  { name: 'Rohan Mehta', role: 'Head of CSR Solutions' },
  { name: 'Kavya Deshpande', role: 'Design Lead' },
  { name: 'Aditya Rao', role: 'Engineering Lead' },
];

export default function About() {
  return (
    <div>
      <Section className="pb-8">
        <SectionHeading
          eyebrow="About us"
          title="We're building trust infrastructure for doing good"
          lead="Sahayog exists because impact deserves the same operational excellence as commerce — and because trust, once verifiable, changes what's possible for everyone."
        />
      </Section>

      <StatsBand />

      <Section>
        <SectionHeading eyebrow="Values" title="What we optimise for" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COMPANY_VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.06}>
              <Card interactive className="h-full p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft">
                  <value.icon className="size-5 text-primary" aria-hidden />
                </span>
                <h3 className="mt-4 text-[15px] font-bold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{value.description}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tinted>
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow="Our story" title="From spreadsheet to ecosystem" centered={false} />
            <div className="mt-8">
              <Timeline items={MILESTONES} />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <SectionHeading eyebrow="The team" title="People behind Sahayog" centered={false} />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {TEAM.map((member) => (
                <Card key={member.name} className="flex items-center gap-3.5 p-4">
                  <Avatar name={member.name} seed={member.name} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">{member.name}</p>
                    <p className="truncate text-xs text-muted">{member.role}</p>
                  </div>
                </Card>
              ))}
            </div>
            <p className="mt-6 text-sm text-muted">
              …plus a distributed team of 28 across engineering, partnerships and trust & safety.
            </p>
          </Reveal>
        </div>
      </Section>

      <CtaBand
        title="Build the trust layer with us"
        lead="Whether you volunteer, run programs or fund them — there's a place for you in this ecosystem."
      />
    </div>
  );
}

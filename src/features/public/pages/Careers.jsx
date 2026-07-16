import { Link } from 'react-router';
import toast from 'react-hot-toast';
import { ArrowRight, Coffee, Globe2, GraduationCap, HeartPulse, MapPin, Sprout } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { CAREERS_ROLES, COMPANY_VALUES } from '@/data/content';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section, SectionHeading, Reveal } from '../components/Section';

const PERKS = [
  { icon: Globe2, title: 'Remote-friendly', body: 'Work from anywhere in India; quarterly team weeks together.' },
  { icon: HeartPulse, title: 'Health first', body: 'Full family health cover plus mental-health support.' },
  { icon: GraduationCap, title: 'Learning budget', body: '₹75,000/year for courses, books and conferences.' },
  { icon: Sprout, title: 'Impact leave', body: '4 paid days a year to volunteer — on Sahayog, naturally.' },
  { icon: Coffee, title: 'Sane hours', body: 'We measure output, not hours online. Deep work is sacred.' },
];

export default function Careers() {
  return (
    <div>
      <Section className="pb-8">
        <SectionHeading
          eyebrow="Careers"
          title="Do the best work of your career — on work that matters"
          lead="We're a small, senior team building trust infrastructure for India's impact ecosystem. High agency, high craft, zero theatre."
        />
      </Section>

      <Section>
        <SectionHeading eyebrow="Culture" title="How we work" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {COMPANY_VALUES.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.06}>
              <Card className="h-full p-6">
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent-soft">
                  <value.icon className="size-5 text-accent" aria-hidden />
                </span>
                <h3 className="mt-4 text-[15px] font-bold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{value.description}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tinted>
        <SectionHeading eyebrow="Open roles" title="Join the team" lead="Six roles open right now. Don't see yours? Write to us anyway." />
        <div className="mx-auto mt-12 max-w-3xl space-y-3">
          {CAREERS_ROLES.map((role, index) => (
            <Reveal key={role.title} delay={index * 0.05}>
              <Card interactive className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <h3 className="text-[15px] font-bold">{role.title}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
                    <Badge tone="primary">{role.team}</Badge>
                    <span className="flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden />
                      {role.location}
                    </span>
                    <span>{role.type}</span>
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => toast.success(`Application started for ${role.title} — we'll be in touch!`)}
                >
                  Apply
                  <ArrowRight className="size-4" aria-hidden />
                </Button>
              </Card>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 text-center">
          <p className="text-sm text-muted">
            Nothing fits?{' '}
            <Link to={PATHS.contact} className="font-semibold text-primary hover:underline">
              Send us an open application
            </Link>
          </p>
        </Reveal>
      </Section>

      <Section>
        <SectionHeading eyebrow="Perks" title="Taken care of, properly" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PERKS.map((perk, index) => (
            <Reveal key={perk.title} delay={index * 0.05}>
              <Card className="h-full p-5 text-center">
                <span className="mx-auto flex size-10 items-center justify-center rounded-xl bg-primary-soft">
                  <perk.icon className="size-5 text-primary" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-bold">{perk.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{perk.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>
    </div>
  );
}

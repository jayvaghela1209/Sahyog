import { Link } from 'react-router';
import { Check } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { FAQS, PRICING_TIERS } from '@/data/content';
import { Accordion } from '@/components/ui/Accordion';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section, SectionHeading, Reveal } from '../components/Section';
import { CtaBand } from '../components/CtaBand';

export default function Pricing() {
  return (
    <div>
      <Section>
        <SectionHeading
          eyebrow="Pricing"
          title="Simple pricing that scales with impact"
          lead="Volunteers are free forever. Organisations pay only when the platform is doing real work for them."
        />

        <div className="mx-auto mt-14 grid max-w-5xl gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier, index) => (
            <Reveal key={tier.name} delay={index * 0.08}>
              <Card
                elevated={tier.highlighted}
                className={`relative flex h-full flex-col p-7 ${tier.highlighted ? 'border-primary shadow-glow lg:-my-3 lg:py-10' : ''}`}
              >
                {tier.highlighted && (
                  <Badge tone="primary" className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most popular
                  </Badge>
                )}
                <h2 className="text-base font-bold">{tier.name}</h2>
                <p className="mt-1 text-[13px] text-muted">{tier.description}</p>
                <p className="mt-5">
                  <span className="stat-figure text-4xl font-bold text-text">{tier.price}</span>
                  <span className="ml-1.5 text-[13px] text-faint">{tier.period}</span>
                </p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-text">
                      <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={tier.highlighted ? 'primary' : 'secondary'}
                  size="lg"
                  className="mt-7 w-full"
                >
                  <Link to={tier.name === 'Enterprise CSR' ? PATHS.contact : PATHS.signup}>{tier.cta}</Link>
                </Button>
              </Card>
            </Reveal>
          ))}
        </div>

        <Reveal className="mx-auto mt-10 max-w-2xl text-center">
          <p className="text-[13px] text-faint">
            All prices exclude GST. NGO pricing is waived for organisations under ₹10L annual budget —{' '}
            <Link to={PATHS.contact} className="font-medium text-primary hover:underline">
              apply here
            </Link>
            .
          </p>
        </Reveal>
      </Section>

      <Section tinted>
        <SectionHeading eyebrow="Questions" title="Pricing FAQs" />
        <Reveal className="mx-auto mt-10 max-w-2xl">
          <Accordion items={FAQS.filter((faq) => ['faq-3', 'faq-4', 'faq-6'].includes(faq.id))} />
        </Reveal>
      </Section>

      <CtaBand
        title="Not sure which plan fits?"
        lead="Walk through the live demo first — every plan's features are enabled there."
      />
    </div>
  );
}

import { useState } from 'react';
import { Briefcase, Building2, HeartHandshake } from 'lucide-react';
import { HOW_IT_WORKS } from '@/data/content';
import { Tabs, TabsList, TabsContent } from '@/components/ui/Tabs';
import { Card } from '@/components/ui/Card';
import { Section, SectionHeading, Reveal } from '../components/Section';
import { StatsBand } from '../components/StatsBand';
import { CtaBand } from '../components/CtaBand';

const TAB_ITEMS = [
  { value: 'volunteer', label: 'For volunteers', icon: HeartHandshake },
  { value: 'ngo', label: 'For NGOs', icon: Building2 },
  { value: 'corporate', label: 'For companies', icon: Briefcase },
];

function StepFlow({ steps }) {
  return (
    <ol className="relative mt-12 grid gap-8 lg:grid-cols-4">
      {steps.map((step, index) => (
        <Reveal key={step.title} delay={index * 0.08}>
          <li className="relative h-full">
            {index < steps.length - 1 && (
              <span
                className="absolute left-full top-8 hidden h-px w-8 -translate-x-4 bg-border lg:block"
                aria-hidden
              />
            )}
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
  );
}

export default function HowItWorks() {
  const [tab, setTab] = useState('volunteer');

  return (
    <div>
      <Section>
        <SectionHeading
          eyebrow="How it works"
          title="Four steps, whoever you are"
          lead="Sahayog meets each side of the ecosystem with a flow designed for them — and connects all three into one accountable loop."
        />

        <Tabs value={tab} onValueChange={setTab} className="mt-10">
          <div className="flex justify-center">
            <TabsList variant="pill" items={TAB_ITEMS} />
          </div>
          {TAB_ITEMS.map((item) => (
            <TabsContent key={item.value} value={item.value}>
              <StepFlow steps={HOW_IT_WORKS[item.value]} />
            </TabsContent>
          ))}
        </Tabs>
      </Section>

      <StatsBand />

      <Section>
        <SectionHeading
          eyebrow="The loop"
          title="Why the whole is greater"
          lead="Volunteers generate verified hours. NGOs convert them into programs. Companies fund what demonstrably works — and every party sees the same trustworthy numbers."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {[
            { title: 'Volunteers bring time', body: 'Verified profiles and tracked hours make every contribution count — and provable.' },
            { title: 'NGOs bring programs', body: 'Verified organisations run structured events with real pipelines and attendance.' },
            { title: 'Companies bring resources', body: 'CSR budgets flow to verified partners, with utilisation visible in real time.' },
          ].map((block, index) => (
            <Reveal key={block.title} delay={index * 0.07}>
              <Card className="h-full p-6 text-center">
                <p className="stat-figure text-4xl font-bold text-primary/25">{index + 1}</p>
                <h3 className="mt-2 text-[15px] font-bold">{block.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{block.body}</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaBand />
    </div>
  );
}

import { Link } from 'react-router';
import { MessageCircleQuestion } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { FAQS } from '@/data/content';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Accordion } from '@/components/ui/Accordion';
import { Section, SectionHeading, Reveal } from '../components/Section';

export default function Faqs() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Help centre"
        title="Frequently asked questions"
        lead="Everything volunteers, NGOs and CSR teams ask us most — answered plainly."
      />

      <Reveal className="mx-auto mt-12 max-w-2xl">
        <Accordion items={FAQS} defaultOpen="faq-1" />
      </Reveal>

      <Reveal className="mx-auto mt-10 max-w-2xl">
        <Card className="flex flex-col items-center gap-4 p-7 text-center sm:flex-row sm:text-left">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft">
            <MessageCircleQuestion className="size-6 text-primary" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 className="text-[15px] font-bold">Still have a question?</h2>
            <p className="mt-1 text-sm text-muted">Our team replies within one working day.</p>
          </div>
          <Button asChild variant="secondary">
            <Link to={PATHS.contact}>Contact us</Link>
          </Button>
        </Card>
      </Reveal>
    </Section>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, FileClock, Send } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { formatDate } from '@/lib/date';
import { titleCase } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useCreateEvent } from '@/hooks/queries/useEvents';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Stepper } from '@/components/ui/Stepper';
import { PageHeader } from '@/components/shared/PageHeader';
import {
  EMPTY_EVENT_FORM,
  EventBasicsFields,
  EventLogisticsFields,
  STEP_FIELDS,
  TIME_OPTIONS,
  buildEventPayload,
  eventSchema,
} from '../components/EventForm';

const STEPS = [
  { id: 'basics', label: 'Basics' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'review', label: 'Review' },
];

const slideVariants = {
  enter: (direction) => ({ opacity: 0, x: direction * 32 }),
  center: { opacity: 1, x: 0 },
  exit: (direction) => ({ opacity: 0, x: direction * -32 }),
};

function SummaryItem({ label, children, wide = false }) {
  return (
    <div className={wide ? 'sm:col-span-2' : undefined}>
      <dt className="text-xs font-medium uppercase tracking-wide text-faint">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-text">{children}</dd>
    </div>
  );
}

function ReviewStep({ values }) {
  const timeLabel = TIME_OPTIONS.find((option) => option.value === values.startTime)?.label ?? values.startTime;
  return (
    <div>
      <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        <SummaryItem label="Title" wide>
          {values.title}
        </SummaryItem>
        <SummaryItem label="Category">{values.category}</SummaryItem>
        <SummaryItem label="Cause">{values.cause}</SummaryItem>
        <SummaryItem label="Mode">{titleCase(values.mode)}</SummaryItem>
        <SummaryItem label="City">{values.city}</SummaryItem>
        <SummaryItem label="Venue" wide>
          {values.venue}
        </SummaryItem>
        <SummaryItem label="Date & time">
          {formatDate(values.date)} · {timeLabel}
        </SummaryItem>
        <SummaryItem label="Duration & capacity">
          {values.durationHours} hours · {values.capacity} volunteers
        </SummaryItem>
        <SummaryItem label="Skills needed" wide>
          <span className="flex flex-wrap gap-1.5">
            {values.skillsNeeded.map((skill) => (
              <Badge key={skill} tone="primary">
                {skill}
              </Badge>
            ))}
          </span>
        </SummaryItem>
        <SummaryItem label="Description" wide>
          <span className="whitespace-pre-line font-normal leading-relaxed text-muted">{values.description}</span>
        </SummaryItem>
      </dl>
      <p className="mt-6 rounded-xl bg-surface-2 px-4 py-3 text-[13px] text-muted">
        Save as a draft to keep editing later, or publish now to start accepting applications immediately.
      </p>
    </div>
  );
}

export default function PostRequirement() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const createEvent = useCreateEvent();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitting, setSubmitting] = useState(null); // 'draft' | 'open' | null

  const form = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: EMPTY_EVENT_FORM,
    mode: 'onTouched',
  });

  async function next() {
    const valid = await form.trigger(STEP_FIELDS[step]);
    if (!valid) return;
    setDirection(1);
    setStep((s) => s + 1);
  }

  function back() {
    setDirection(-1);
    setStep((s) => s - 1);
  }

  async function submit(status) {
    const valid = await form.trigger();
    if (!valid) return;
    setSubmitting(status);
    try {
      await createEvent.mutateAsync({ ...buildEventPayload(form.getValues()), ngoId: profileId, status });
      navigate(PATHS.ngo.events);
    } catch {
      // error toast handled by the mutation wrapper
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Post a requirement"
        description="Describe what you need — volunteers across the platform will see it once published."
        breadcrumbs={[{ label: 'Requirements', to: PATHS.ngo.requirements }, { label: 'New' }]}
      />

      <Card>
        <CardContent>
          <Stepper steps={STEPS} current={step} className="mb-8" />

          <div className="overflow-x-clip">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                {step === 0 && <EventBasicsFields form={form} />}
                {step === 1 && <EventLogisticsFields form={form} />}
                {step === 2 && <ReviewStep values={form.getValues()} />}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
            <Button variant="ghost" onClick={back} disabled={step === 0 || submitting !== null}>
              <ArrowLeft className="size-4" aria-hidden />
              Back
            </Button>
            {step < 2 ? (
              <Button onClick={next}>
                Continue
                <ArrowRight className="size-4" aria-hidden />
              </Button>
            ) : (
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  loading={submitting === 'draft'}
                  disabled={submitting === 'open'}
                  onClick={() => submit('draft')}
                >
                  <FileClock className="size-4" aria-hidden />
                  Save as draft
                </Button>
                <Button
                  loading={submitting === 'open'}
                  disabled={submitting === 'draft'}
                  onClick={() => submit('open')}
                >
                  <Send className="size-4" aria-hidden />
                  Publish now
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

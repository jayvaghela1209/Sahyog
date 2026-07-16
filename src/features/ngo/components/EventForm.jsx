import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { dayjs } from '@/lib/date';
import { CAUSES, EVENT_CATEGORIES, SKILLS } from '@/constants/enums';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { RadioGroup } from '@/components/ui/RadioGroup';
import { Select } from '@/components/ui/Select';
import { Separator } from '@/components/ui/Separator';
import { TagInput } from '@/components/ui/TagInput';
import { Textarea } from '@/components/ui/Textarea';

/** Hourly start-time slots between 06:00 and 18:00. */
export const TIME_OPTIONS = Array.from({ length: 13 }, (_, i) => {
  const hour = i + 6;
  return {
    value: `${String(hour).padStart(2, '0')}:00`,
    label: dayjs().hour(hour).minute(0).format('h:mm A'),
  };
});

/** 2–8 hour durations — doubles as the hours awarded on completion. */
export const DURATION_OPTIONS = Array.from({ length: 7 }, (_, i) => ({
  value: String(i + 2),
  label: `${i + 2} hours`,
}));

export const eventSchema = z.object({
  title: z.string().min(8, 'Give the event a descriptive title (at least 8 characters)'),
  category: z.string().min(1, 'Pick a category'),
  cause: z.string().min(1, 'Pick a cause'),
  description: z
    .string()
    .min(40, 'Describe the work in at least 40 characters so volunteers know what to expect')
    .max(500, 'Keep the description under 500 characters'),
  city: z.string().min(2, 'City is required'),
  venue: z.string().min(3, 'Venue is required'),
  mode: z.enum(['onsite', 'remote']),
  date: z.string().min(1, 'Pick a date'),
  startTime: z.string().min(1, 'Pick a start time'),
  durationHours: z.string().min(1, 'Pick a duration'),
  capacity: z.coerce.number().int('Whole numbers only').min(5, 'At least 5 volunteers').max(200, 'At most 200 volunteers'),
  skillsNeeded: z.array(z.string()).min(1, 'Add at least one skill'),
});

/** Field names per wizard step, for scoped validation with trigger(). */
export const STEP_FIELDS = [
  ['title', 'category', 'cause', 'description'],
  ['city', 'venue', 'mode', 'date', 'startTime', 'durationHours', 'capacity', 'skillsNeeded'],
];

export const EMPTY_EVENT_FORM = {
  title: '',
  category: '',
  cause: '',
  description: '',
  city: '',
  venue: '',
  mode: 'onsite',
  date: '',
  startTime: '09:00',
  durationHours: '4',
  capacity: 20,
  skillsNeeded: [],
};

/** Maps an event entity back to form values (for editing). */
export function eventToFormValues(event) {
  const starts = dayjs(event.startsAt);
  const rawDuration = event.hoursAwarded ?? dayjs(event.endsAt).diff(starts, 'hour');
  return {
    title: event.title ?? '',
    category: event.category ?? '',
    cause: event.cause ?? '',
    description: event.description ?? '',
    city: event.city ?? '',
    venue: event.venue ?? '',
    mode: event.mode ?? 'onsite',
    date: starts.format('YYYY-MM-DD'),
    startTime: starts.format('HH:00'),
    durationHours: String(Math.min(8, Math.max(2, rawDuration || 4))),
    capacity: event.capacity ?? 20,
    skillsNeeded: event.skillsNeeded ?? [],
  };
}

/** Maps validated form values to an event payload (startsAt/endsAt built with dayjs). */
export function buildEventPayload(values) {
  const duration = Number(values.durationHours);
  const startsAt = dayjs(`${values.date}T${values.startTime}`);
  return {
    title: values.title.trim(),
    category: values.category,
    cause: values.cause,
    description: values.description.trim(),
    city: values.city.trim(),
    venue: values.venue.trim(),
    mode: values.mode,
    startsAt: startsAt.toISOString(),
    endsAt: startsAt.add(duration, 'hour').toISOString(),
    hoursAwarded: duration,
    capacity: values.capacity,
    skillsNeeded: values.skillsNeeded,
  };
}

const CATEGORY_OPTIONS = EVENT_CATEGORIES.map((c) => ({ value: c, label: c }));
const CAUSE_OPTIONS = CAUSES.map((c) => ({ value: c, label: c }));

/** Step 1 — what the event is about. */
export function EventBasicsFields({ form }) {
  const { register, control, formState: { errors } } = form;
  return (
    <div className="space-y-5">
      <FormField label="Event title" error={errors.title} required>
        {(id, invalid) => (
          <Input
            id={id}
            invalid={invalid}
            placeholder="e.g. Weekend teaching drive at Ashray shelter"
            {...register('title')}
          />
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField control={control} name="category" label="Category" required>
          {(field, id, invalid) => (
            <Select
              id={id}
              invalid={invalid}
              value={field.value}
              onValueChange={field.onChange}
              options={CATEGORY_OPTIONS}
              placeholder="Pick a category"
            />
          )}
        </FormField>
        <FormField control={control} name="cause" label="Cause" required>
          {(field, id, invalid) => (
            <Select
              id={id}
              invalid={invalid}
              value={field.value}
              onValueChange={field.onChange}
              options={CAUSE_OPTIONS}
              placeholder="Pick a cause"
            />
          )}
        </FormField>
      </div>
      <FormField
        control={control}
        name="description"
        label="Description"
        hint="What will volunteers do, and what impact will it have?"
        required
      >
        {(field, id, invalid) => (
          <Textarea
            id={id}
            invalid={invalid}
            rows={5}
            maxLength={500}
            showCount
            placeholder="Describe the activity, schedule and anything volunteers should bring…"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      </FormField>
    </div>
  );
}

/** Step 2 — where, when and who. */
export function EventLogisticsFields({ form }) {
  const { register, control, formState: { errors } } = form;
  return (
    <div className="space-y-5">
      <FormField control={control} name="mode" label="Mode" required>
        {(field) => (
          <RadioGroup
            cards
            value={field.value}
            onValueChange={field.onChange}
            options={[
              { value: 'onsite', label: 'On-site', description: 'Volunteers gather at your venue.' },
              { value: 'remote', label: 'Remote', description: 'Volunteers contribute from anywhere.' },
            ]}
          />
        )}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="City" error={errors.city} required>
          {(id, invalid) => <Input id={id} invalid={invalid} placeholder="e.g. Pune" {...register('city')} />}
        </FormField>
        <FormField label="Venue" error={errors.venue} required>
          {(id, invalid) => (
            <Input id={id} invalid={invalid} placeholder="e.g. Community hall, Sector 12" {...register('venue')} />
          )}
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <FormField control={control} name="date" label="Date" required>
          {(field, id, invalid) => (
            <DatePicker id={id} invalid={invalid} value={field.value} onChange={field.onChange} disablePast />
          )}
        </FormField>
        <FormField control={control} name="startTime" label="Start time" required>
          {(field, id, invalid) => (
            <Select id={id} invalid={invalid} value={field.value} onValueChange={field.onChange} options={TIME_OPTIONS} />
          )}
        </FormField>
        <FormField
          control={control}
          name="durationHours"
          label="Duration"
          hint="Also the hours awarded"
          required
        >
          {(field, id, invalid) => (
            <Select
              id={id}
              invalid={invalid}
              value={field.value}
              onValueChange={field.onChange}
              options={DURATION_OPTIONS}
            />
          )}
        </FormField>
      </div>
      <FormField label="Volunteer capacity" hint="Between 5 and 200 volunteers" error={errors.capacity} required>
        {(id, invalid) => (
          <Input id={id} invalid={invalid} type="number" min={5} max={200} className="sm:max-w-48" {...register('capacity')} />
        )}
      </FormField>
      <FormField control={control} name="skillsNeeded" label="Skills needed" required>
        {(field, id, invalid) => (
          <TagInput
            id={id}
            invalid={invalid}
            value={field.value}
            onChange={field.onChange}
            suggestions={SKILLS}
            placeholder="Add a skill…"
          />
        )}
      </FormField>
    </div>
  );
}

/**
 * Full single-screen event form — used by the edit dialog on the event detail
 * page. The multi-step wizard composes the field groups directly instead.
 */
export function EventForm({ defaultValues, onSubmit, onCancel, submitLabel = 'Save changes', busy = false }) {
  const form = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: { ...EMPTY_EVENT_FORM, ...defaultValues },
    mode: 'onTouched',
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => onSubmit(buildEventPayload(values)))}
      className="space-y-6"
      noValidate
    >
      <EventBasicsFields form={form} />
      <Separator label="Logistics" />
      <EventLogisticsFields form={form} />
      <div className="flex items-center justify-end gap-3 pt-1">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={busy}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Building2, Clock3, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Section, SectionHeading, Reveal } from '../components/Section';

const schema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email('Enter a valid email address'),
  topic: z.string().min(1, 'Pick a topic'),
  message: z.string().min(20, 'Give us at least a couple of sentences'),
});

const TOPICS = [
  { value: 'sales', label: 'CSR / Enterprise sales' },
  { value: 'ngo', label: 'NGO onboarding & verification' },
  { value: 'support', label: 'Product support' },
  { value: 'press', label: 'Press & partnerships' },
  { value: 'other', label: 'Something else' },
];

const OFFICES = [
  { icon: Building2, title: 'Bengaluru HQ', body: '4th Floor, Indiqube Alpha, Koramangala 5th Block, Bengaluru 560095' },
  { icon: MapPin, title: 'Mumbai', body: 'WeWork Enam Sambhav, BKC, Mumbai 400051' },
];

export default function Contact() {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', topic: '', message: '' },
  });

  async function onSubmit(values) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    toast.success(`Thanks ${values.name.split(' ')[0]} — we'll reply within one working day.`);
    reset();
  }

  return (
    <Section>
      <SectionHeading
        eyebrow="Contact"
        title="Talk to a human"
        lead="Sales, support, partnerships or press — the right person will get back to you within one working day."
      />

      <div className="mx-auto mt-14 grid max-w-5xl gap-8 lg:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <Card>
            <CardHeader>
              <CardTitle>Send us a message</CardTitle>
              <CardDescription>We read everything — no ticket black holes.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField label="Your name" error={errors.name} required>
                    {(id, invalid) => <Input id={id} placeholder="Aarav Sharma" invalid={invalid} {...register('name')} />}
                  </FormField>
                  <FormField label="Email" error={errors.email} required>
                    {(id, invalid) => (
                      <Input id={id} type="email" placeholder="you@example.com" invalid={invalid} {...register('email')} />
                    )}
                  </FormField>
                </div>
                <FormField control={control} name="topic" label="Topic" required>
                  {(field, id, invalid) => (
                    <Select
                      id={id}
                      invalid={invalid}
                      options={TOPICS}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="What is this about?"
                    />
                  )}
                </FormField>
                <FormField label="Message" error={errors.message} required>
                  {(id, invalid) => (
                    <Textarea
                      id={id}
                      rows={5}
                      maxLength={1000}
                      showCount
                      placeholder="Tell us what you need…"
                      invalid={invalid}
                      {...register('message')}
                    />
                  )}
                </FormField>
                <Button type="submit" size="lg" loading={isSubmitting}>
                  Send message
                </Button>
              </form>
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={0.1} className="space-y-4">
          <Card className="p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft">
              <Mail className="size-5 text-primary" aria-hidden />
            </span>
            <h3 className="mt-3 text-sm font-bold">Email</h3>
            <p className="mt-1 text-sm text-muted">hello@sahayog.example</p>
            <p className="text-sm text-muted">support@sahayog.example</p>
          </Card>
          <Card className="p-6">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft">
              <Phone className="size-5 text-accent" aria-hidden />
            </span>
            <h3 className="mt-3 text-sm font-bold">Phone</h3>
            <p className="mt-1 text-sm text-muted">+91 80471 12233</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-faint">
              <Clock3 className="size-3.5" aria-hidden />
              Mon–Fri, 10:00–18:00 IST
            </p>
          </Card>
          {OFFICES.map((office) => (
            <Card key={office.title} className="p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-success-soft">
                <office.icon className="size-5 text-success" aria-hidden />
              </span>
              <h3 className="mt-3 text-sm font-bold">{office.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{office.body}</p>
            </Card>
          ))}
        </Reveal>
      </div>
    </Section>
  );
}

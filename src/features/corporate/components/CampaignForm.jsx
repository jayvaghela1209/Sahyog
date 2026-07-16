import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CircleAlert, Rocket, X } from 'lucide-react';
import { dayjs } from '@/lib/date';
import { useNgosList } from '@/hooks/queries/useNgos';
import { DialogBody, DialogClose, DialogFooter } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { DatePicker } from '@/components/ui/DatePicker';
import { Combobox } from '@/components/ui/Combobox';
import { FormField } from '@/components/ui/FormField';
import { Label } from '@/components/ui/Label';
import { Avatar } from '@/components/ui/Avatar';

const MAX_PARTNERS = 3;

const schema = z
  .object({
    name: z.string().min(6, 'Give the campaign a name of at least 6 characters'),
    description: z.string().min(10, 'Add a short description of the campaign'),
    goalAmount: z.coerce.number().min(100000, 'Goal must be at least ₹1,00,000'),
    startsAt: z.string().min(1, 'Pick a start date'),
    endsAt: z.string().min(1, 'Pick an end date'),
  })
  .refine((v) => !v.startsAt || !v.endsAt || !dayjs(v.endsAt).isBefore(dayjs(v.startsAt)), {
    path: ['endsAt'],
    message: 'End date must be after the start date',
  });

/**
 * New-campaign form (used inside the Campaigns page dialog).
 * Partner NGOs are added one at a time via a Combobox into a chip list (max 3).
 * Calls `onSubmit({ name, description, goalAmount, startsAt, endsAt, ngoIds })`.
 */
export function CampaignForm({ onSubmit, submitting = false }) {
  const { data: ngos = [] } = useNgosList({ verified: true });
  const [partners, setPartners] = useState([]);
  const [partnerError, setPartnerError] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '', goalAmount: '', startsAt: '', endsAt: '' },
  });

  const available = ngos
    .filter((n) => !partners.some((p) => p.id === n.id))
    .map((n) => ({ value: n.id, label: n.name, hint: n.city }));

  function addPartner(ngoId) {
    if (!ngoId || partners.length >= MAX_PARTNERS) return;
    const ngo = ngos.find((n) => n.id === ngoId);
    if (!ngo) return;
    setPartners((prev) => [...prev, { id: ngo.id, name: ngo.name }]);
    setPartnerError(null);
  }

  function submit(values) {
    if (!partners.length) {
      setPartnerError('Add at least one partner NGO');
      return;
    }
    onSubmit({ ...values, ngoIds: partners.map((p) => p.id) });
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="flex min-h-0 flex-1 flex-col">
      <DialogBody className="space-y-4 pb-5">
        <FormField label="Campaign name" error={errors.name} required>
          {(id, invalid) => (
            <Input
              id={id}
              invalid={invalid}
              placeholder="e.g. Green Schools Initiative FY27"
              {...register('name')}
            />
          )}
        </FormField>

        <FormField label="Description" error={errors.description} required>
          {(id, invalid) => (
            <Textarea
              id={id}
              invalid={invalid}
              rows={3}
              maxLength={280}
              showCount
              placeholder="What will this campaign fund, and what impact do you expect?"
              {...register('description')}
            />
          )}
        </FormField>

        <FormField label="Goal amount" error={errors.goalAmount} required hint="Minimum goal ₹1,00,000">
          {(id, invalid) => (
            <Input
              id={id}
              invalid={invalid}
              type="number"
              min={100000}
              step={50000}
              inputMode="numeric"
              placeholder="25,00,000"
              {...register('goalAmount')}
            />
          )}
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField control={control} name="startsAt" label="Starts" required>
            {(field, id, invalid) => (
              <DatePicker id={id} invalid={invalid} value={field.value} onChange={field.onChange} disablePast />
            )}
          </FormField>
          <FormField control={control} name="endsAt" label="Ends" required>
            {(field, id, invalid) => (
              <DatePicker id={id} invalid={invalid} value={field.value} onChange={field.onChange} disablePast />
            )}
          </FormField>
        </div>

        <div>
          <Label required>Partner NGOs</Label>
          {partners.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {partners.map((partner) => (
                <span
                  key={partner.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft py-1 pl-1.5 pr-2 text-[13px] font-medium text-primary"
                >
                  <Avatar square name={partner.name} seed={partner.id} size="xs" />
                  {partner.name}
                  <button
                    type="button"
                    aria-label={`Remove ${partner.name}`}
                    onClick={() => setPartners((prev) => prev.filter((p) => p.id !== partner.id))}
                    className="rounded-full p-0.5 transition-colors hover:bg-primary/15"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </span>
              ))}
            </div>
          )}
          {partners.length < MAX_PARTNERS ? (
            <Combobox
              options={available}
              value={null}
              onValueChange={addPartner}
              invalid={Boolean(partnerError)}
              placeholder="Add a verified NGO…"
              searchPlaceholder="Search verified NGOs…"
            />
          ) : (
            <p className="text-[13px] text-faint">Maximum of {MAX_PARTNERS} partners added.</p>
          )}
          {partnerError ? (
            <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[13px] text-danger">
              <CircleAlert className="size-3.5 shrink-0" aria-hidden />
              {partnerError}
            </p>
          ) : (
            <p className="mt-1.5 text-[13px] text-faint">Up to {MAX_PARTNERS} verified partners per campaign.</p>
          )}
        </div>
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="secondary">Cancel</Button>
        </DialogClose>
        <Button type="submit" loading={submitting}>
          <Rocket className="size-4" aria-hidden />
          Launch campaign
        </Button>
      </DialogFooter>
    </form>
  );
}

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { HandCoins, IndianRupee, Megaphone } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCreateDonation } from '@/hooks/queries/useDonations';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Combobox } from '@/components/ui/Combobox';
import { FormField } from '@/components/ui/FormField';
import { Label } from '@/components/ui/Label';
import { Avatar } from '@/components/ui/Avatar';

const NO_CAMPAIGN = 'direct';

const schema = z.object({
  ngoId: z.string().min(1, 'Choose an NGO to support'),
  amount: z.coerce.number().min(1000, 'Minimum donation is ₹1,000'),
  campaignId: z.string().optional(),
  note: z.string().max(200, 'Keep the note under 200 characters').optional(),
});

/**
 * Record-a-donation dialog, reused across BrowseNgos, CampaignDetail and Funding.
 *
 * - `ngo` ({id,name}) presets and locks the NGO; otherwise pass `ngoOptions`
 *   ([{id,name,city?}]) with `ngoPicker` "combobox" (default) or "select".
 * - `campaign` ({id,name}) presets and locks the campaign; otherwise pass
 *   `campaignOptions` for an optional campaign Select.
 */
export function DonationDialog({
  open,
  onOpenChange,
  ngo = null,
  ngoOptions = [],
  ngoPicker = 'combobox',
  campaign = null,
  campaignOptions = [],
}) {
  const { profileId } = useAuth();
  const createDonation = useCreateDonation();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { ngoId: ngo?.id ?? '', amount: '', campaignId: NO_CAMPAIGN, note: '' },
  });

  useEffect(() => {
    if (open) reset({ ngoId: ngo?.id ?? '', amount: '', campaignId: NO_CAMPAIGN, note: '' });
  }, [open, ngo?.id, reset]);

  async function onSubmit(values) {
    try {
      await createDonation.mutateAsync({
        companyId: profileId,
        ngoId: values.ngoId,
        amount: values.amount,
        campaignId: campaign?.id ?? (values.campaignId !== NO_CAMPAIGN ? values.campaignId : null),
        note: values.note?.trim() ?? '',
      });
      onOpenChange(false);
    } catch {
      // failure toast handled by the mutation wrapper
    }
  }

  const ngoSelectOptions = ngoOptions.map((n) => ({
    value: n.id,
    label: n.name,
    hint: n.city,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogHeader
          title="Record donation"
          description="Log a CSR contribution — a receipt is generated automatically."
        />
        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-4 pb-5">
            {ngo ? (
              <div>
                <Label>NGO</Label>
                <div className="flex items-center gap-3 rounded-input border border-border bg-surface-2/60 px-3.5 py-2.5">
                  <Avatar square name={ngo.name} seed={ngo.id} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text">{ngo.name}</p>
                    <p className="text-xs text-faint">Partner NGO</p>
                  </div>
                </div>
              </div>
            ) : (
              <FormField control={control} name="ngoId" label="NGO" required>
                {(field, id, invalid) =>
                  ngoPicker === 'select' ? (
                    <Select
                      id={id}
                      invalid={invalid}
                      value={field.value || undefined}
                      onValueChange={field.onChange}
                      options={ngoSelectOptions}
                      placeholder="Choose an NGO"
                    />
                  ) : (
                    <Combobox
                      id={id}
                      invalid={invalid}
                      value={field.value || null}
                      onValueChange={(v) => field.onChange(v ?? '')}
                      options={ngoSelectOptions}
                      placeholder="Choose an NGO"
                      searchPlaceholder="Search NGOs…"
                    />
                  )
                }
              </FormField>
            )}

            <FormField label="Amount" error={errors.amount} required hint="Minimum contribution ₹1,000">
              {(id, invalid) => (
                <Input
                  id={id}
                  invalid={invalid}
                  type="number"
                  min={1000}
                  step={500}
                  inputMode="numeric"
                  placeholder="50,000"
                  icon={IndianRupee}
                  {...register('amount')}
                />
              )}
            </FormField>

            {campaign ? (
              <div>
                <Label>Campaign</Label>
                <div className="flex items-center gap-3 rounded-input border border-border bg-surface-2/60 px-3.5 py-2.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft">
                    <Megaphone className="size-4 text-primary" aria-hidden />
                  </span>
                  <p className="truncate text-sm font-medium text-text">{campaign.name}</p>
                </div>
              </div>
            ) : campaignOptions.length > 0 ? (
              <FormField control={control} name="campaignId" label="Campaign" hint="Optional — attribute this donation to a campaign">
                {(field, id, invalid) => (
                  <Select
                    id={id}
                    invalid={invalid}
                    value={field.value}
                    onValueChange={field.onChange}
                    options={[
                      { value: NO_CAMPAIGN, label: 'Direct donation (no campaign)' },
                      ...campaignOptions.map((c) => ({ value: c.id, label: c.name })),
                    ]}
                  />
                )}
              </FormField>
            ) : null}

            <FormField label="Note" error={errors.note}>
              {(id, invalid) => (
                <Input
                  id={id}
                  invalid={invalid}
                  placeholder="e.g. Quarterly grant for the literacy program"
                  {...register('note')}
                />
              )}
            </FormField>
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Cancel</Button>
            </DialogClose>
            <Button type="submit" loading={createDonation.isPending}>
              <HandCoins className="size-4" aria-hidden />
              Record donation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

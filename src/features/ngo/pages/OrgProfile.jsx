import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BadgeCheck, Globe, MapPin, Save } from 'lucide-react';
import { CAUSES } from '@/constants/enums';
import { truncate } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useNgo, useUpdateNgo } from '@/hooks/queries/useNgos';
import { Avatar, gradientFor } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Rating } from '@/components/ui/Rating';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { TagInput } from '@/components/ui/TagInput';
import { Textarea } from '@/components/ui/Textarea';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

const profileSchema = z.object({
  name: z.string().min(3, 'Organisation name is required'),
  contactName: z.string().min(3, 'Contact person is required'),
  city: z.string().min(2, 'City is required'),
  address: z.string().min(8, 'Enter the full registered address'),
  website: z.url('Enter a valid website URL (https://…)'),
  foundedYear: z.coerce
    .number()
    .int('Whole year only')
    .min(1900, 'Year must be 1900 or later')
    .max(2026, 'Year cannot be in the future'),
  registrationNo: z.string().min(4, 'Registration number is required'),
  causes: z.array(z.string()).min(1, 'Add at least one cause'),
  about: z.string().min(40, 'Tell your story in at least 40 characters').max(500, 'Keep it under 500 characters'),
});

function ProfileForm({ ngo, profileId }) {
  const updateNgo = useUpdateNgo();

  const values = useMemo(
    () => ({
      name: ngo.name ?? '',
      contactName: ngo.contactName ?? '',
      city: ngo.city ?? '',
      address: ngo.address ?? '',
      website: ngo.website ?? '',
      foundedYear: ngo.foundedYear ?? 2000,
      registrationNo: ngo.registrationNo ?? '',
      causes: ngo.causes ?? [],
      about: ngo.about ?? '',
    }),
    [ngo]
  );

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    values,
    resetOptions: { keepDirtyValues: true },
    mode: 'onTouched',
  });

  const preview = watch();
  const verified = ngo.verification?.status === 'verified';

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <Card>
        <CardHeader>
          <CardTitle>Organisation details</CardTitle>
          <CardDescription>This is what volunteers and companies see on your public page.</CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form
            onSubmit={handleSubmit((data) => updateNgo.mutate({ id: profileId, ...data }))}
            className="space-y-5"
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Organisation name" error={errors.name} required>
                {(id, invalid) => <Input id={id} invalid={invalid} {...register('name')} />}
              </FormField>
              <FormField label="Contact person" error={errors.contactName} required>
                {(id, invalid) => <Input id={id} invalid={invalid} {...register('contactName')} />}
              </FormField>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="City" error={errors.city} required>
                {(id, invalid) => <Input id={id} invalid={invalid} {...register('city')} />}
              </FormField>
              <FormField label="Website" error={errors.website} required>
                {(id, invalid) => (
                  <Input id={id} invalid={invalid} type="url" placeholder="https://…" {...register('website')} />
                )}
              </FormField>
            </div>
            <FormField label="Registered address" error={errors.address} required>
              {(id, invalid) => <Input id={id} invalid={invalid} {...register('address')} />}
            </FormField>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Founded year" error={errors.foundedYear} required>
                {(id, invalid) => (
                  <Input id={id} invalid={invalid} type="number" min={1900} max={2026} {...register('foundedYear')} />
                )}
              </FormField>
              <FormField label="Registration number" error={errors.registrationNo} required>
                {(id, invalid) => <Input id={id} invalid={invalid} {...register('registrationNo')} />}
              </FormField>
            </div>
            <FormField control={control} name="causes" label="Causes" required>
              {(field, id, invalid) => (
                <TagInput
                  id={id}
                  invalid={invalid}
                  value={field.value}
                  onChange={field.onChange}
                  suggestions={CAUSES}
                  placeholder="Add a cause…"
                />
              )}
            </FormField>
            <FormField
              control={control}
              name="about"
              label="About"
              hint="Your mission, programs and impact in a nutshell."
              required
            >
              {(field, id, invalid) => (
                <Textarea
                  id={id}
                  invalid={invalid}
                  rows={5}
                  maxLength={500}
                  showCount
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            </FormField>
            <div className="flex justify-end pt-1">
              <Button type="submit" loading={updateNgo.isPending} disabled={!isDirty}>
                <Save className="size-4" aria-hidden />
                Save changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Live public preview */}
      <div className="lg:sticky lg:top-20">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-faint">Public preview</p>
        <Card elevated className="overflow-hidden">
          <div className="h-20 w-full" style={{ background: gradientFor(profileId) }} aria-hidden />
          <CardContent className="pt-0">
            <div className="-mt-7 flex items-end gap-3">
              <Avatar name={preview.name} seed={profileId} size="lg" square className="ring-4 ring-surface" />
              <div className="min-w-0 pb-0.5">
                <p className="flex items-center gap-1.5 truncate text-base font-bold text-text">
                  <span className="truncate">{preview.name || 'Your organisation'}</span>
                  {verified && <BadgeCheck className="size-4.5 shrink-0 text-success" aria-hidden />}
                </p>
                <Rating value={ngo.rating ?? 0} showValue />
              </div>
            </div>

            <p className="mt-3 flex items-center gap-1.5 text-[13px] text-muted">
              <MapPin className="size-3.5 shrink-0" aria-hidden />
              {preview.city || 'City'} · Since {preview.foundedYear || '—'}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(preview.causes ?? []).slice(0, 4).map((cause) => (
                <Badge key={cause} tone="primary">
                  {cause}
                </Badge>
              ))}
              {(preview.causes ?? []).length > 4 && (
                <Badge tone="neutral">+{preview.causes.length - 4}</Badge>
              )}
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              {truncate(preview.about || 'Your mission statement will appear here.', 150)}
            </p>

            {preview.website && (
              <p className="mt-3 flex items-center gap-1.5 truncate text-[13px] font-medium text-primary">
                <Globe className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{preview.website}</span>
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function OrgProfile() {
  const { profileId } = useAuth();
  const { data: ngo, isLoading, isError, refetch } = useNgo(profileId);

  return (
    <div>
      <PageHeader
        title="Organisation profile"
        description="Keep your public information accurate — it powers trust and discovery."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : isLoading || !ngo ? (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
          <Card>
            <CardContent className="space-y-4">
              <SkeletonText lines={8} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="space-y-4">
              <Skeleton className="size-14 rounded-xl" />
              <SkeletonText lines={4} />
            </CardContent>
          </Card>
        </div>
      ) : (
        <ProfileForm ngo={ngo} profileId={profileId} />
      )}
    </div>
  );
}

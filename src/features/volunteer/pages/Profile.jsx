import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Award, Building2, CalendarDays, Save } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { CAUSES, SKILLS } from '@/constants/enums';
import { CITIES } from '@/data/pools';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/queries/useCompanies';
import { useUpdateVolunteer, useVolunteer } from '@/hooks/queries/useVolunteers';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { ProgressRing } from '@/components/ui/Progress';
import { Select } from '@/components/ui/Select';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { TagInput } from '@/components/ui/TagInput';
import { Textarea } from '@/components/ui/Textarea';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';

const POINTS_PER_LEVEL = 400;

const CITY_OPTIONS = CITIES.map((city) => ({ value: city, label: city }));

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  phone: z.string().min(8, 'Enter a valid phone number.'),
  city: z.string().min(1, 'Select your city.'),
  bio: z.string().max(240, 'Keep your bio under 240 characters.'),
  skills: z.array(z.string()),
  causes: z.array(z.string()),
});

function FormSkeleton() {
  return (
    <Card className="p-6">
      <div className="space-y-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-10 w-full" />
          </div>
        ))}
        <Skeleton className="h-10 w-32" />
      </div>
    </Card>
  );
}

export default function Profile() {
  const { profileId } = useAuth();
  const { data: volunteer, isLoading, isError, refetch } = useVolunteer(profileId);
  const { data: company } = useCompany(volunteer?.companyId);
  const updateVolunteer = useUpdateVolunteer();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    values: volunteer
      ? {
          name: volunteer.name ?? '',
          phone: volunteer.phone ?? '',
          city: volunteer.city ?? '',
          bio: volunteer.bio ?? '',
          skills: volunteer.skills ?? [],
          causes: volunteer.causes ?? [],
        }
      : undefined,
  });

  async function onSubmit(values) {
    await updateVolunteer.mutateAsync({ id: profileId, ...values });
  }

  const level = volunteer?.level ?? 1;
  const points = volunteer?.points ?? 0;
  const nextLevelPoints = level * POINTS_PER_LEVEL;

  return (
    <div>
      <PageHeader
        title="My profile"
        description="Keep your details fresh — NGOs use them to match you with the right events."
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Edit form */}
          <div className="lg:col-span-2">
            {isLoading || !volunteer ? (
              <FormSkeleton />
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Personal details</CardTitle>
                  <CardDescription>This information appears on your applications.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <FormField label="Full name" error={errors.name} required>
                        {(id, invalid) => (
                          <Input id={id} invalid={invalid} placeholder="Your name" {...register('name')} />
                        )}
                      </FormField>
                      <FormField label="Phone" error={errors.phone} required>
                        {(id, invalid) => (
                          <Input
                            id={id}
                            type="tel"
                            invalid={invalid}
                            placeholder="+91 98XXXXXXXX"
                            {...register('phone')}
                          />
                        )}
                      </FormField>
                    </div>

                    <FormField control={control} name="city" label="City" required>
                      {(field, id, invalid) => (
                        <Select
                          id={id}
                          invalid={invalid}
                          value={field.value}
                          onValueChange={field.onChange}
                          options={CITY_OPTIONS}
                          placeholder="Select your city"
                        />
                      )}
                    </FormField>

                    <FormField
                      label="Bio"
                      error={errors.bio}
                      hint="A short intro NGOs see alongside your applications."
                    >
                      {(id, invalid) => (
                        <Textarea
                          id={id}
                          invalid={invalid}
                          rows={4}
                          maxLength={240}
                          showCount
                          placeholder="Tell NGOs a little about yourself…"
                          {...register('bio')}
                        />
                      )}
                    </FormField>

                    <FormField control={control} name="skills" label="Skills">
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

                    <FormField control={control} name="causes" label="Causes you care about">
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

                    <div className="flex justify-end border-t border-border pt-5">
                      <Button type="submit" loading={updateVolunteer.isPending}>
                        <Save className="size-4" aria-hidden />
                        Save changes
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Summary */}
          <div>
            {isLoading || !volunteer ? (
              <Card className="p-6">
                <div className="flex flex-col items-center gap-4">
                  <Skeleton className="size-20 rounded-full" />
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-3.5 w-40" />
                </div>
                <SkeletonText lines={3} className="mt-6" />
              </Card>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center text-center">
                  <Avatar name={volunteer.name} seed={volunteer.id} size="xl" />
                  <h2 className="mt-3 text-lg font-bold">{volunteer.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted">
                    <CalendarDays className="size-3.5 text-faint" aria-hidden />
                    Member since {formatDate(volunteer.joinedAt)}
                  </p>

                  <ProgressRing
                    value={points}
                    max={nextLevelPoints}
                    size={112}
                    strokeWidth={8}
                    tone="accent"
                    className="mt-5"
                  >
                    <div className="text-center">
                      <p className="stat-figure text-lg font-bold leading-none text-text">Lv {level}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {Math.min(100, Math.round((points / nextLevelPoints) * 100))}%
                      </p>
                    </div>
                  </ProgressRing>
                  <p className="mt-3 text-[13px] text-muted">
                    <span className="stat-figure font-semibold text-text">{formatNumber(points)}</span> /{' '}
                    {formatNumber(nextLevelPoints)} points to level {level + 1}
                  </p>

                  {(volunteer.badges ?? []).length > 0 && (
                    <ul className="mt-6 w-full space-y-2 border-t border-border pt-5 text-left">
                      {volunteer.badges.map((badge) => (
                        <li key={badge} className="flex items-center gap-2.5 text-[13px] font-medium text-text">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft">
                            <Award className="size-3.5 text-accent" aria-hidden />
                          </span>
                          {badge}
                        </li>
                      ))}
                    </ul>
                  )}

                  {company && (
                    <div className="mt-6 flex w-full items-center gap-3 rounded-xl bg-surface-2/70 p-3.5 text-left">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
                        <Building2 className="size-4 text-primary" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-text">{company.name}</p>
                        <p className="text-xs text-faint">Corporate volunteering programme</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

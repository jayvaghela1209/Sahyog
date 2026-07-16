import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Briefcase, Building2, HeartHandshake, LockKeyhole, Mail, User } from 'lucide-react';
import { cn } from '@/lib/cn';
import { PATHS } from '@/constants/routes';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { PasswordStrength, scorePassword } from '../components/PasswordStrength';

const ROLE_OPTIONS = [
  { value: 'volunteer', label: 'Volunteer', icon: HeartHandshake, blurb: 'I want to give my time' },
  { value: 'ngo', label: 'NGO', icon: Building2, blurb: 'We run programs' },
  { value: 'corporate', label: 'Company', icon: Briefcase, blurb: 'We fund CSR impact' },
];

const schema = z.object({
  role: z.enum(['volunteer', 'ngo', 'corporate']),
  name: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'At least 8 characters').refine((value) => scorePassword(value) >= 1, {
    message: 'Add numbers or symbols to strengthen it',
  }),
  terms: z.literal(true, { message: 'Please accept the terms to continue' }),
});

export default function Signup() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole = ['volunteer', 'ngo', 'corporate'].includes(params.get('role')) ? params.get('role') : 'volunteer';
  const [terms, setTerms] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: initialRole, name: '', email: '', password: '', terms: false },
  });

  const role = watch('role');
  const password = watch('password');

  async function onSubmit(values) {
    try {
      await authService.signup(values);
      navigate(PATHS.welcome, { replace: true });
    } catch (error) {
      setError('root', { message: error.message });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Create your account</h1>
      <p className="mt-1.5 text-sm text-muted">Join the ecosystem — it takes under a minute.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <div role="radiogroup" aria-label="Account type" className="grid grid-cols-3 gap-2.5">
          {ROLE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={role === option.value}
              onClick={() => setValue('role', option.value)}
              className={cn(
                'rounded-xl border p-3 text-left transition-all',
                role === option.value
                  ? 'border-primary bg-primary-soft/50 shadow-xs'
                  : 'border-border hover:border-border-strong'
              )}
            >
              <option.icon
                className={cn('size-5', role === option.value ? 'text-primary' : 'text-muted')}
                aria-hidden
              />
              <p className="mt-2 text-[13px] font-semibold text-text">{option.label}</p>
              <p className="text-[11px] leading-snug text-faint">{option.blurb}</p>
            </button>
          ))}
        </div>

        <FormField
          label={role === 'volunteer' ? 'Full name' : 'Organisation name'}
          error={errors.name}
          required
        >
          {(id, invalid) => (
            <Input
              id={id}
              icon={User}
              placeholder={role === 'volunteer' ? 'Aarav Sharma' : role === 'ngo' ? 'Asha Kiran Foundation' : 'Veridian Technologies'}
              autoComplete="name"
              invalid={invalid}
              {...register('name')}
            />
          )}
        </FormField>

        <FormField label="Work email" error={errors.email} required>
          {(id, invalid) => (
            <Input id={id} type="email" icon={Mail} placeholder="you@example.com" autoComplete="email" invalid={invalid} {...register('email')} />
          )}
        </FormField>

        <FormField label="Password" error={errors.password} required>
          {(id, invalid) => (
            <div>
              <Input
                id={id}
                type="password"
                icon={LockKeyhole}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                invalid={invalid}
                {...register('password')}
              />
              <PasswordStrength password={password} />
            </div>
          )}
        </FormField>

        <FormField error={errors.terms}>
          {(id) => (
            <Checkbox
              id={id}
              checked={terms}
              onCheckedChange={(checked) => {
                setTerms(Boolean(checked));
                setValue('terms', Boolean(checked), { shouldValidate: true });
              }}
              label={
                <span className="text-[13px] text-muted">
                  I agree to the{' '}
                  <Link to={PATHS.terms} className="font-medium text-primary hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to={PATHS.privacy} className="font-medium text-primary hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              }
            />
          )}
        </FormField>

        {errors.root && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[13px] font-medium text-danger">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to={PATHS.login} className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

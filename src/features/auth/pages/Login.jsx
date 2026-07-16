import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { PATHS, roleHome } from '@/constants/routes';
import { DEMO_ACCOUNTS } from '@/constants/demoAccounts';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Separator } from '@/components/ui/Separator';
import { Tooltip } from '@/components/ui/Tooltip';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  async function onSubmit(values) {
    try {
      const session = await authService.login(values);
      navigate(location.state?.from ?? roleHome(session.role), { replace: true });
    } catch (error) {
      setError('root', { message: error.message });
    }
  }

  function fillDemo(account) {
    setValue('email', account.email, { shouldValidate: true });
    setValue('password', account.password, { shouldValidate: true });
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Welcome back</h1>
      <p className="mt-1.5 text-sm text-muted">Sign in to continue to your workspace.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <FormField label="Email" error={errors.email} required>
          {(id, invalid) => (
            <Input
              id={id}
              type="email"
              icon={Mail}
              placeholder="you@example.com"
              autoComplete="email"
              invalid={invalid}
              {...register('email')}
            />
          )}
        </FormField>

        <FormField label="Password" error={errors.password} required>
          {(id, invalid) => (
            <Input
              id={id}
              type={showPassword ? 'text' : 'password'}
              icon={LockKeyhole}
              placeholder="••••••••••"
              autoComplete="current-password"
              invalid={invalid}
              trailing={
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((v) => !v)}
                  className="rounded p-1 text-faint hover:text-text"
                >
                  {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                </button>
              }
              {...register('password')}
            />
          )}
        </FormField>

        <div className="flex items-center justify-end">
          <Link to={PATHS.forgotPassword} className="text-[13px] font-medium text-primary hover:underline">
            Forgot password?
          </Link>
        </div>

        {errors.root && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[13px] font-medium text-danger">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <Separator label="or use a demo account" className="my-7" />

      <div className="grid grid-cols-2 gap-2.5">
        {DEMO_ACCOUNTS.map((account) => (
          <Tooltip key={account.role} content={`Fills ${account.email}`}>
            <Button variant="secondary" size="sm" onClick={() => fillDemo(account)}>
              <account.icon className="size-4 text-primary" aria-hidden />
              {account.title}
            </Button>
          </Tooltip>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-faint">
        Demo password is <span className="stat-figure font-semibold text-muted">password123</span> — or skip typing
        entirely on the{' '}
        <Link to={PATHS.explore} className="font-medium text-primary hover:underline">
          Explore page
        </Link>
        .
      </p>

      <p className="mt-8 text-center text-sm text-muted">
        New to Sahayog?{' '}
        <Link to={PATHS.signup} className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

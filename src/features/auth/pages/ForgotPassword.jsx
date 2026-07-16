import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Mail } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';

const schema = z.object({ email: z.string().email('Enter a valid email address') });

export default function ForgotPassword() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  async function onSubmit({ email }) {
    try {
      await authService.requestOtp(email);
      navigate(`${PATHS.otp}?email=${encodeURIComponent(email)}`);
    } catch (error) {
      setError('root', { message: error.message });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Reset your password</h1>
      <p className="mt-1.5 text-sm text-muted">
        Enter your account email and we'll send a one-time verification code.
      </p>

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

        {errors.root && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[13px] font-medium text-danger">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Send verification code
        </Button>
      </form>

      <p className="mt-8 text-center">
        <Link
          to={PATHS.login}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-text"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

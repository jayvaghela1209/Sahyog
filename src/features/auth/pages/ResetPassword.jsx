import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { authService } from '@/services/authService';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { PasswordStrength, scorePassword } from '../components/PasswordStrength';

const schema = z
  .object({
    password: z.string().min(8, 'At least 8 characters').refine((v) => scorePassword(v) >= 1, {
      message: 'Add numbers or symbols to strengthen it',
    }),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, { path: ['confirm'], message: 'Passwords do not match' });

export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '', confirm: '' } });

  const password = watch('password');

  async function onSubmit(values) {
    try {
      await authService.resetPassword({ email, password: values.password });
      toast.success('Password updated — sign in with your new password');
      navigate(PATHS.login, { replace: true });
    } catch (error) {
      setError('root', { message: error.message });
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Set a new password</h1>
      <p className="mt-1.5 text-sm text-muted">
        Choose a strong password for <span className="font-semibold text-text">{email || 'your account'}</span>.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4" noValidate>
        <FormField label="New password" error={errors.password} required>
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

        <FormField label="Confirm password" error={errors.confirm} required>
          {(id, invalid) => (
            <Input
              id={id}
              type="password"
              icon={LockKeyhole}
              placeholder="Repeat the password"
              autoComplete="new-password"
              invalid={invalid}
              {...register('confirm')}
            />
          )}
        </FormField>

        {errors.root && (
          <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-[13px] font-medium text-danger">
            {errors.root.message}
          </p>
        )}

        <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
          Update password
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

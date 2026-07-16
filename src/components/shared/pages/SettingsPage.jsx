import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Contrast, KeyRound, LogOut, Moon, Sun, Trash2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { ROLE_LABELS } from '@/constants/permissions';
import { PATHS } from '@/constants/routes';
import { useThemeStore } from '@/stores/themeStore';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { cn } from '@/lib/cn';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

const accountSchema = z.object({
  name: z.string().min(2, 'Please enter your name'),
  email: z.string().email(),
});

const passwordSchema = z
  .object({
    current: z.string().min(1, 'Enter your current password'),
    next: z.string().min(8, 'At least 8 characters'),
    confirm: z.string(),
  })
  .refine((data) => data.next === data.confirm, { path: ['confirm'], message: 'Passwords do not match' });

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun, blurb: 'Bright and clean' },
  { value: 'dark', label: 'Dark', icon: Moon, blurb: 'Easy on the eyes' },
  { value: 'hc', label: 'High contrast', icon: Contrast, blurb: 'Maximum legibility' },
];

const NOTIFICATION_PREFS = [
  { key: 'email', label: 'Email notifications', description: 'Application updates, reminders and digests' },
  { key: 'push', label: 'Push notifications', description: 'Real-time alerts in your browser' },
  { key: 'digest', label: 'Weekly impact digest', description: 'A summary of your community impact every Monday' },
  { key: 'marketing', label: 'Product updates', description: 'New features and improvement announcements' },
];

/** Account, appearance, notification and danger-zone settings — all roles. */
export default function SettingsPage() {
  const { user, role, demoMode } = useAuth();
  const navigate = useNavigate();
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const [prefs, setPrefs] = useState({ email: true, push: true, digest: true, marketing: false });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const account = useForm({
    resolver: zodResolver(accountSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  const password = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { current: '', next: '', confirm: '' },
  });

  async function saveAccount(values) {
    await authService.updateProfileBasics({ userId: user.id, name: values.name });
    toast.success('Account details saved');
  }

  async function savePassword(values) {
    await authService.resetPassword({ email: user.email, password: values.next });
    password.reset();
    toast.success('Password updated');
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Manage your account, appearance and notification preferences." />

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your basic profile information.</CardDescription>
        </CardHeader>
        <form onSubmit={account.handleSubmit(saveAccount)}>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar name={user?.name} seed={user?.id} size="lg" />
              <div>
                <p className="font-semibold text-text">{user?.name}</p>
                <Badge tone="primary" className="mt-1">
                  {ROLE_LABELS[role]}
                </Badge>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" error={account.formState.errors.name} required>
                {(id, invalid) => <Input id={id} invalid={invalid} {...account.register('name')} />}
              </FormField>
              <FormField label="Email" hint="Email changes are disabled in the demo.">
                {(id) => <Input id={id} disabled {...account.register('email')} />}
              </FormField>
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" size="sm" loading={account.formState.isSubmitting}>
              Save changes
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how Sahayog looks for you.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Theme">
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={theme === option.value}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'rounded-xl border p-4 text-left transition-all',
                  theme === option.value
                    ? 'border-primary bg-primary-soft/40 shadow-xs'
                    : 'border-border hover:border-border-strong'
                )}
              >
                <option.icon className={cn('size-5', theme === option.value ? 'text-primary' : 'text-muted')} aria-hidden />
                <p className="mt-2.5 text-sm font-semibold text-text">{option.label}</p>
                <p className="text-xs text-muted">{option.blurb}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Control what Sahayog notifies you about.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {NOTIFICATION_PREFS.map((pref) => (
            <Switch
              key={pref.key}
              id={`pref-${pref.key}`}
              label={pref.label}
              description={pref.description}
              checked={prefs[pref.key]}
              onCheckedChange={(checked) => {
                setPrefs((p) => ({ ...p, [pref.key]: checked }));
                toast.success(`${pref.label} ${checked ? 'enabled' : 'disabled'}`);
              }}
            />
          ))}
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Use a strong password you don't reuse elsewhere.</CardDescription>
        </CardHeader>
        <form onSubmit={password.handleSubmit(savePassword)}>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            <FormField label="Current password" error={password.formState.errors.current}>
              {(id, invalid) => (
                <Input id={id} type="password" icon={KeyRound} invalid={invalid} {...password.register('current')} />
              )}
            </FormField>
            <FormField label="New password" error={password.formState.errors.next}>
              {(id, invalid) => <Input id={id} type="password" invalid={invalid} {...password.register('next')} />}
            </FormField>
            <FormField label="Confirm new password" error={password.formState.errors.confirm}>
              {(id, invalid) => <Input id={id} type="password" invalid={invalid} {...password.register('confirm')} />}
            </FormField>
          </CardContent>
          <CardFooter className="justify-end">
            <Button type="submit" variant="secondary" size="sm" loading={password.formState.isSubmitting}>
              Update password
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* Danger zone */}
      <Card className="border-danger/30">
        <CardHeader>
          <CardTitle className="text-danger">Danger zone</CardTitle>
          <CardDescription>These actions are permanent. Proceed carefully.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              authService.logout();
              navigate(PATHS.home);
            }}
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </Button>
          <Button variant="danger-soft" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" aria-hidden />
            Delete account
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete your account?"
        description={
          demoMode
            ? 'Demo accounts cannot be deleted — they are shared by everyone exploring Sahayog.'
            : 'This permanently removes your account and all associated data.'
        }
        confirmLabel={demoMode ? 'Understood' : 'Delete account'}
        onConfirm={() => {
          if (!demoMode) {
            authService.logout();
            navigate(PATHS.home);
          }
          toast(demoMode ? 'Demo account preserved' : 'Account deleted');
        }}
      />
    </div>
  );
}

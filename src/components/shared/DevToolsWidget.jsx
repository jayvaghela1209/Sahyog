import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { DatabaseBackup, FlaskConical } from 'lucide-react';
import { cn } from '@/lib/cn';
import { DEMO_ACCOUNTS } from '@/constants/demoAccounts';
import { roleHome } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { db } from '@/services/db';
import { useUiStore } from '@/stores/uiStore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * Demo-mode only: instant role switching, failure-rate control and data reset.
 * Rendered nowhere in a "real" session — demoMode comes from the auth session.
 */
export function DevToolsWidget() {
  const { role, demoMode } = useAuth();
  const chaosMode = useUiStore((s) => s.chaosMode);
  const setChaosMode = useUiStore((s) => s.setChaosMode);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [switching, setSwitching] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  if (!demoMode) return null;

  async function switchTo(nextRole) {
    if (nextRole === role) return;
    setSwitching(nextRole);
    try {
      await authService.switchRole(nextRole);
      queryClient.clear();
      navigate(roleHome(nextRole));
      toast.success(`Switched to the ${nextRole} workspace`);
    } finally {
      setSwitching(null);
    }
  }

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Developer tools"
            className={cn(
              'fixed bottom-20 left-4 z-40 flex size-11 items-center justify-center rounded-full md:bottom-5',
              'bg-text text-bg shadow-lg transition-transform hover:scale-105 active:scale-95',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
            )}
          >
            <FlaskConical className="size-5" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent side="top" align="start" className="w-72">
          <p className="font-heading text-sm font-bold text-text">Developer tools</p>
          <p className="mt-0.5 text-xs text-muted">Demo-mode utilities for exploring Sahayog.</p>

          <p className="mb-1.5 mt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">Switch role</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <Button
                key={account.role}
                variant={account.role === role ? 'primary' : 'secondary'}
                size="sm"
                loading={switching === account.role}
                onClick={() => switchTo(account.role)}
              >
                <account.icon className="size-4" aria-hidden />
                {account.title}
              </Button>
            ))}
          </div>

          <p className="mb-1.5 mt-4 text-[11px] font-semibold uppercase tracking-wider text-faint">
            Simulated failure rate
          </p>
          <SegmentedControl
            ariaLabel="Simulated failure rate"
            value={chaosMode}
            onValueChange={setChaosMode}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'low', label: '3%' },
              { value: 'high', label: '25%' },
            ]}
            className="w-full"
          />

          <Separator className="my-4" />
          <Button variant="danger-soft" size="sm" className="w-full" onClick={() => setConfirmReset(true)}>
            <DatabaseBackup className="size-4" aria-hidden />
            Reset demo data
          </Button>
        </PopoverContent>
      </Popover>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo data?"
        description="All local changes will be discarded and the original seed data restored. Your session stays active."
        confirmLabel="Reset data"
        onConfirm={() => {
          db.reset();
          queryClient.clear();
          toast.success('Demo data restored to its original state');
        }}
      />
    </>
  );
}

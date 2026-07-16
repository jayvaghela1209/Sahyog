import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Clock4, Send, UserCheck, UserPlus, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompanyStats, useEmployees } from '@/hooks/queries/useCompanies';
import { formatHours, formatNumber } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { ProgressRing } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/components/ui/FormField';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog';

function InviteDialog({ open, onOpenChange }) {
  const [emails, setEmails] = useState('');
  const [error, setError] = useState(null);

  function handleSend() {
    const addresses = emails
      .split(/[\n,;]+/)
      .map((e) => e.trim())
      .filter((e) => e.includes('@'));
    if (!addresses.length) {
      setError('Enter at least one valid email address');
      return;
    }
    toast.success(`Invitations sent to ${addresses.length} address${addresses.length > 1 ? 'es' : ''}`);
    setEmails('');
    setError(null);
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setError(null);
        onOpenChange(next);
      }}
    >
      <DialogContent size="sm">
        <DialogHeader
          title="Invite employees"
          description="Demo only — invitations are simulated and not actually delivered."
        />
        <DialogBody className="pb-5">
          <FormField
            label="Email addresses"
            error={error}
            hint="Separate multiple addresses with commas or new lines"
            required
          >
            {(id, invalid) => (
              <Textarea
                id={id}
                invalid={invalid}
                rows={4}
                placeholder={'priya.sharma@company.com,\nrahul.verma@company.com'}
                value={emails}
                onChange={(e) => {
                  setEmails(e.target.value);
                  setError(null);
                }}
              />
            )}
          </FormField>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button onClick={handleSend}>
            <Send className="size-4" aria-hidden />
            Send invitations
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Employees() {
  const { profileId } = useAuth();
  const employeesQ = useEmployees(profileId);
  const statsQ = useCompanyStats(profileId);
  const [inviteOpen, setInviteOpen] = useState(false);

  const isError = employeesQ.isError || statsQ.isError;
  const retry = () => [employeesQ, statsQ].forEach((q) => q.isError && q.refetch());

  const stats = statsQ.data;
  const employees = employeesQ.data ?? [];
  const participationRate = stats?.participationRate ?? 0;

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Employee',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} seed={row.original.id} size="sm" />
            <span className="font-medium text-text">{row.original.name}</span>
          </div>
        ),
      },
      { accessorKey: 'city', header: 'City', cell: ({ getValue }) => <span className="text-muted">{getValue()}</span> },
      {
        accessorKey: 'skills',
        header: 'Skills',
        enableSorting: false,
        cell: ({ getValue }) => {
          const skills = getValue() ?? [];
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {skills.slice(0, 2).map((skill) => (
                <Badge key={skill} tone="outline">
                  {skill}
                </Badge>
              ))}
              {skills.length > 2 && <span className="text-xs text-faint">+{skills.length - 2}</span>}
            </div>
          );
        },
      },
      {
        accessorKey: 'eventsCompleted',
        header: 'Events',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: 'totalHours',
        header: 'Hours',
        cell: ({ getValue }) => <span className="stat-figure font-medium text-text">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: 'level',
        header: 'Level',
        cell: ({ getValue }) => <Badge tone="accent">Level {getValue()}</Badge>,
      },
      {
        id: 'participation',
        accessorFn: (row) => (row.participation ? 'Active' : 'Yet to start'),
        header: 'Participation',
        cell: ({ row }) =>
          row.original.participation ? (
            <Badge tone="success" dot>
              Active
            </Badge>
          ) : (
            <Badge tone="neutral" dot>
              Yet to start
            </Badge>
          ),
      },
    ],
    []
  );

  return (
    <div>
      <PageHeader
        title="Employees"
        description="Track how your workforce volunteers through Sahayog — hours, events and engagement."
      />

      {isError ? (
        <ErrorState onRetry={retry} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Registered employees"
              value={formatNumber(stats?.employeesRegistered)}
              icon={Users}
              loading={statsQ.isLoading}
            />
            <StatCard
              label="Active volunteers"
              value={formatNumber(stats?.employeesActive)}
              icon={UserCheck}
              loading={statsQ.isLoading}
            />
            {statsQ.isLoading ? (
              <Card className="p-5">
                <Skeleton className="size-[72px] rounded-full" />
                <Skeleton className="mt-3 h-4 w-24" />
              </Card>
            ) : (
              <Card interactive className="flex items-center gap-4 p-5">
                <ProgressRing value={participationRate} size={76} strokeWidth={7} tone="accent">
                  <span className="stat-figure text-sm font-bold text-text">{participationRate}%</span>
                </ProgressRing>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-muted">Participation rate</p>
                  <p className="stat-figure mt-0.5 text-lg font-bold text-text">
                    {formatNumber(stats?.employeesActive)} of {formatNumber(stats?.employeesRegistered)}
                  </p>
                  <p className="text-xs text-faint">have volunteered</p>
                </div>
              </Card>
            )}
            <StatCard
              label="Total hours"
              value={formatHours(stats?.employeeHours)}
              icon={Clock4}
              loading={statsQ.isLoading}
            />
          </div>

          <DataTable
            columns={columns}
            data={employees}
            loading={employeesQ.isLoading}
            searchPlaceholder="Search employees…"
            exportFilename="employees.csv"
            pageSize={10}
            toolbar={
              <Button size="sm" onClick={() => setInviteOpen(true)}>
                <UserPlus className="size-4" aria-hidden />
                Invite employees
              </Button>
            }
            emptyState={{
              icon: Users,
              title: 'No employees registered yet',
              description: 'Invite your workforce to join Sahayog and volunteer under your company banner.',
              actionLabel: 'Invite employees',
              onAction: () => setInviteOpen(true),
            }}
          />
        </div>
      )}

      <InviteDialog open={inviteOpen} onOpenChange={setInviteOpen} />
    </div>
  );
}

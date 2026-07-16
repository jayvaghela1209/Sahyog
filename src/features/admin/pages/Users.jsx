import { useMemo, useState } from 'react';
import { Ban, CheckCircle2, Trash2, Users as UsersIcon } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { titleCase } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useRemoveUser, useSetUserStatus, useUsersList } from '@/hooks/queries/useUsers';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { RowActions } from '../components/RowActions';

const ROLE_TONE = {
  volunteer: 'primary',
  ngo: 'accent',
  corporate: 'info',
  admin: 'danger',
};

const ROLE_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'volunteer', label: 'Volunteer' },
  { value: 'ngo', label: 'NGO' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'admin', label: 'Admin' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'pending', label: 'Pending' },
];

export default function Users() {
  const { user } = useAuth();
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [confirmSuspend, setConfirmSuspend] = useState(null);

  const { data, isLoading, isError, refetch } = useUsersList({ role, status });
  const setUserStatus = useSetUserStatus();
  const removeUser = useRemoveUser();

  const rows = Array.isArray(data) ? data : [];

  const columns = useMemo(
    () => [
      {
        id: 'user',
        header: 'User',
        accessorFn: (row) => `${row.name} ${row.email}`,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} seed={row.original.id} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">{row.original.name}</p>
              <p className="truncate text-xs text-muted">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: ({ getValue }) => (
          <Badge tone={ROLE_TONE[getValue()] ?? 'neutral'}>{titleCase(getValue())}</Badge>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Joined',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{formatDate(getValue())}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      },
      {
        id: '_actions',
        size: 48,
        enableSorting: false,
        enableHiding: false,
        header: '',
        meta: { headerLabel: 'Actions' },
        cell: ({ row }) => (
          <RowActions
            label={`Actions for ${row.original.name}`}
            items={[
              {
                label: 'Suspend',
                icon: Ban,
                hidden: row.original.status === 'suspended',
                onSelect: () => setConfirmSuspend(row.original),
              },
              {
                label: 'Activate',
                icon: CheckCircle2,
                hidden: row.original.status === 'active',
                onSelect: () =>
                  setUserStatus.mutate({ id: row.original.id, status: 'active', adminUserId: user.id }),
              },
              {
                label: 'Remove',
                icon: Trash2,
                destructive: true,
                separatorBefore: true,
                onSelect: () => removeUser(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [removeUser, setUserStatus, user.id]
  );

  return (
    <div>
      <PageHeader
        title="Users"
        description="Every account on the platform — search, filter, suspend or remove."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search name or email…"
          enableSelection
          exportFilename="users.csv"
          toolbar={
            <>
              <Select
                size="sm"
                className="w-40"
                aria-label="Filter by role"
                options={ROLE_OPTIONS}
                value={role}
                onValueChange={setRole}
              />
              <Select
                size="sm"
                className="w-40"
                aria-label="Filter by status"
                options={STATUS_OPTIONS}
                value={status}
                onValueChange={setStatus}
              />
            </>
          }
          bulkActions={[
            {
              label: 'Suspend',
              icon: Ban,
              destructive: true,
              onClick: async (selected) => {
                for (const row of selected) {
                  await setUserStatus.mutateAsync({ id: row.id, status: 'suspended', adminUserId: user.id });
                }
              },
            },
            {
              label: 'Activate',
              icon: CheckCircle2,
              onClick: async (selected) => {
                for (const row of selected) {
                  await setUserStatus.mutateAsync({ id: row.id, status: 'active', adminUserId: user.id });
                }
              },
            },
          ]}
          emptyState={{
            icon: UsersIcon,
            title: 'No users found',
            description: 'Try changing the role or status filters.',
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmSuspend)}
        onOpenChange={(open) => !open && setConfirmSuspend(null)}
        title={`Suspend ${confirmSuspend?.name}?`}
        description="They will lose access to the platform immediately. You can reactivate the account at any time."
        confirmLabel="Suspend account"
        onConfirm={() =>
          setUserStatus.mutateAsync({ id: confirmSuspend.id, status: 'suspended', adminUserId: user.id })
        }
      />
    </div>
  );
}

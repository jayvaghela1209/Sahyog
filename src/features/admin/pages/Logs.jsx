import { useMemo, useState } from 'react';
import { ScrollText } from 'lucide-react';
import { titleCase } from '@/lib/format';
import { formatDateTime } from '@/lib/date';
import { useActivityLogs } from '@/hooks/queries/useActivityLogs';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';

const ROLE_TONE = {
  volunteer: 'primary',
  ngo: 'accent',
  corporate: 'info',
  admin: 'danger',
  system: 'neutral',
};

const ROLE_OPTIONS = [
  { value: 'all', label: 'All roles' },
  { value: 'volunteer', label: 'Volunteer' },
  { value: 'ngo', label: 'NGO' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'admin', label: 'Admin' },
];

export default function Logs() {
  const [role, setRole] = useState('all');
  const { data, isLoading, isError, refetch } = useActivityLogs({ role });

  const rows = Array.isArray(data) ? data : [];

  const columns = useMemo(
    () => [
      {
        id: 'actor',
        header: 'Actor',
        accessorFn: (row) => `${row.actorName} ${row.actorRole}`,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.actorName} seed={row.original.actorId} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">{row.original.actorName}</p>
              <Badge tone={ROLE_TONE[row.original.actorRole] ?? 'neutral'} className="mt-0.5">
                {titleCase(row.original.actorRole)}
              </Badge>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'action',
        header: 'Action',
        cell: ({ getValue }) => (
          <code className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-xs text-muted">{getValue()}</code>
        ),
      },
      {
        accessorKey: 'label',
        header: 'Detail',
        cell: ({ getValue }) => <span className="block max-w-80 truncate text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'at',
        header: 'When',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{formatDateTime(getValue())}</span>,
      },
    ],
    []
  );

  return (
    <div>
      <PageHeader
        title="Activity logs"
        description="A chronological audit trail of actions taken across the platform."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search actor, action or detail…"
          pageSize={15}
          exportFilename="activity-logs.csv"
          toolbar={
            <Select
              size="sm"
              className="w-40"
              aria-label="Filter by actor role"
              options={ROLE_OPTIONS}
              value={role}
              onValueChange={setRole}
            />
          }
          emptyState={{
            icon: ScrollText,
            title: 'No activity yet',
            description: 'Actions across the platform will be recorded here.',
          }}
        />
      )}
    </div>
  );
}

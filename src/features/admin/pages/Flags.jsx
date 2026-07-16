import { useMemo, useState } from 'react';
import { CheckCircle2, Flag as FlagIcon, Search, XCircle } from 'lucide-react';
import { titleCase } from '@/lib/format';
import { fromNow } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import { useFlagsList, useUpdateFlagStatus } from '@/hooks/queries/useFlags';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { RowActions } from '../components/RowActions';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'open', label: 'Open' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
];

const TYPE_OPTIONS = [
  { value: 'all', label: 'All types' },
  { value: 'event', label: 'Event' },
  { value: 'review', label: 'Review' },
  { value: 'ngo', label: 'NGO' },
];

const TYPE_TONE = { event: 'primary', review: 'warning', ngo: 'accent' };

export default function Flags() {
  const { user } = useAuth();
  const [status, setStatus] = useState('all');
  const [targetType, setTargetType] = useState('all');

  const { data, isLoading, isError, refetch } = useFlagsList({ status, targetType });
  const updateFlagStatus = useUpdateFlagStatus();

  const rows = Array.isArray(data) ? data : [];

  const columns = useMemo(
    () => [
      {
        accessorKey: 'targetLabel',
        header: 'Target',
        cell: ({ getValue }) => (
          <span className="block max-w-56 truncate text-sm font-medium text-text">{getValue()}</span>
        ),
      },
      {
        accessorKey: 'targetType',
        header: 'Type',
        cell: ({ getValue }) => (
          <Badge tone={TYPE_TONE[getValue()] ?? 'neutral'}>{titleCase(getValue())}</Badge>
        ),
      },
      {
        accessorKey: 'reason',
        header: 'Reason',
        cell: ({ getValue }) => <span className="block max-w-56 truncate text-[13px] text-danger">{getValue()}</span>,
      },
      {
        accessorKey: 'reporterName',
        header: 'Reported by',
        cell: ({ getValue }) => <span className="text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'createdAt',
        header: 'Reported',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{fromNow(getValue())}</span>,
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
            label={`Actions for flag on ${row.original.targetLabel}`}
            items={[
              {
                label: 'Mark reviewing',
                icon: Search,
                hidden: row.original.status === 'reviewing',
                onSelect: () =>
                  updateFlagStatus.mutate({ id: row.original.id, status: 'reviewing', adminUserId: user.id }),
              },
              {
                label: 'Resolve',
                icon: CheckCircle2,
                hidden: row.original.status === 'resolved',
                onSelect: () =>
                  updateFlagStatus.mutate({ id: row.original.id, status: 'resolved', adminUserId: user.id }),
              },
              {
                label: 'Dismiss',
                icon: XCircle,
                hidden: row.original.status === 'dismissed',
                onSelect: () =>
                  updateFlagStatus.mutate({ id: row.original.id, status: 'dismissed', adminUserId: user.id }),
              },
            ]}
          />
        ),
      },
    ],
    [updateFlagStatus, user.id]
  );

  return (
    <div>
      <PageHeader
        title="Flags"
        description="A flat audit view of every content flag — filter by status or target type."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search target, reason or reporter…"
          exportFilename="flags.csv"
          toolbar={
            <>
              <Select
                size="sm"
                className="w-40"
                aria-label="Filter by status"
                options={STATUS_OPTIONS}
                value={status}
                onValueChange={setStatus}
              />
              <Select
                size="sm"
                className="w-36"
                aria-label="Filter by target type"
                options={TYPE_OPTIONS}
                value={targetType}
                onValueChange={setTargetType}
              />
            </>
          }
          emptyState={{
            icon: FlagIcon,
            title: 'No flags found',
            description: 'Nothing matches the current filters.',
          }}
        />
      )}
    </div>
  );
}

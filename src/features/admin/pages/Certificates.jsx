import { useMemo, useState } from 'react';
import { Award, RotateCcw, ShieldX } from 'lucide-react';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/date';
import {
  useCertificatesList,
  useRestoreCertificate,
  useRevokeCertificate,
} from '@/hooks/queries/useCertificates';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CopyButton } from '@/components/shared/CopyButton';
import { StatusBadge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { RowActions } from '../components/RowActions';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'valid', label: 'Valid' },
  { value: 'revoked', label: 'Revoked' },
];

export default function Certificates() {
  const [status, setStatus] = useState('all');
  const [confirmRevoke, setConfirmRevoke] = useState(null);

  const { data, isLoading, isError, refetch } = useCertificatesList({ status });
  const revokeCertificate = useRevokeCertificate();
  const restoreCertificate = useRestoreCertificate();

  const rows = Array.isArray(data) ? data : [];

  const columns = useMemo(
    () => [
      {
        accessorKey: 'code',
        header: 'Code',
        cell: ({ getValue }) => (
          <span className="flex items-center gap-1.5">
            <span className="stat-figure whitespace-nowrap text-[13px] font-medium text-text">{getValue()}</span>
            <CopyButton text={getValue()} label="Copy code" />
          </span>
        ),
      },
      {
        accessorKey: 'volunteerName',
        header: 'Volunteer',
        cell: ({ getValue }) => <span className="font-medium text-text">{getValue()}</span>,
      },
      {
        accessorKey: 'ngoName',
        header: 'NGO',
        cell: ({ getValue }) => <span className="text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'eventTitle',
        header: 'Event',
        cell: ({ getValue }) => <span className="block max-w-52 truncate text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'hours',
        header: 'Hours',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: 'issuedAt',
        header: 'Issued',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{formatDate(getValue())}</span>,
      },
      {
        accessorKey: 'verifyCount',
        header: 'Verifications',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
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
            label={`Actions for ${row.original.code}`}
            items={[
              {
                label: 'Revoke',
                icon: ShieldX,
                destructive: true,
                hidden: row.original.status !== 'valid',
                onSelect: () => setConfirmRevoke(row.original),
              },
              {
                label: 'Restore',
                icon: RotateCcw,
                hidden: row.original.status !== 'revoked',
                onSelect: () => restoreCertificate.mutate(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [restoreCertificate]
  );

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="Issued volunteering certificates — revoke fraudulent ones or restore mistakes."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search code, volunteer, NGO or event…"
          exportFilename="certificates.csv"
          toolbar={
            <Select
              size="sm"
              className="w-36"
              aria-label="Filter by status"
              options={STATUS_OPTIONS}
              value={status}
              onValueChange={setStatus}
            />
          }
          emptyState={{
            icon: Award,
            title: 'No certificates found',
            description: 'Certificates appear here once NGOs issue them.',
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmRevoke)}
        onOpenChange={(open) => !open && setConfirmRevoke(null)}
        title={`Revoke ${confirmRevoke?.code}?`}
        description={`Public verification for ${confirmRevoke?.volunteerName}’s certificate will start failing immediately. You can restore it later.`}
        confirmLabel="Revoke certificate"
        onConfirm={() => revokeCertificate.mutateAsync(confirmRevoke.id)}
      />
    </div>
  );
}

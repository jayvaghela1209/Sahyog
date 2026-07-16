import { useMemo, useState } from 'react';
import { Award, RotateCcw, ShieldOff } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { formatHours, formatNumber } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import {
  useCertificatesList,
  useRestoreCertificate,
  useRevokeCertificate,
} from '@/hooks/queries/useCertificates';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { CopyButton } from '@/components/shared/CopyButton';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

export default function Certificates() {
  const { profileId } = useAuth();
  const { data, isLoading, isError, refetch } = useCertificatesList({ ngoId: profileId });
  const revoke = useRevokeCertificate();
  const restore = useRestoreCertificate();
  const [revokeTarget, setRevokeTarget] = useState(null);

  const restoreMutate = restore.mutate;
  const columns = useMemo(
    () => [
      {
        accessorKey: 'code',
        header: 'Code',
        cell: ({ row }) => (
          <span className="flex items-center gap-1">
            <span className="stat-figure font-mono text-xs text-text">{row.original.code}</span>
            <CopyButton text={row.original.code} label="Copy code" />
          </span>
        ),
      },
      {
        accessorKey: 'volunteerName',
        header: 'Volunteer',
        cell: ({ row }) => <span className="font-medium text-text">{row.original.volunteerName}</span>,
      },
      {
        accessorKey: 'eventTitle',
        header: 'Event',
        cell: ({ row }) => (
          <span className="block max-w-52 truncate text-muted" title={row.original.eventTitle}>
            {row.original.eventTitle}
          </span>
        ),
      },
      {
        accessorKey: 'hours',
        header: 'Hours',
        cell: ({ row }) => <span className="stat-figure text-muted">{formatHours(row.original.hours)}</span>,
      },
      {
        accessorKey: 'issuedAt',
        header: 'Issued',
        cell: ({ row }) => <span className="whitespace-nowrap text-muted">{formatDate(row.original.issuedAt)}</span>,
      },
      {
        accessorKey: 'verifyCount',
        header: 'Verifications',
        cell: ({ row }) => <span className="stat-figure">{formatNumber(row.original.verifyCount)}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: '_actions',
        enableSorting: false,
        enableHiding: false,
        size: 96,
        header: '',
        meta: { headerLabel: 'Actions' },
        cell: ({ row }) =>
          row.original.status === 'valid' ? (
            <Button size="xs" variant="danger-soft" onClick={() => setRevokeTarget(row.original)}>
              <ShieldOff className="size-3.5" aria-hidden />
              Revoke
            </Button>
          ) : (
            <Button
              size="xs"
              variant="secondary"
              disabled={restore.isPending}
              onClick={() => restoreMutate(row.original.id)}
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Restore
            </Button>
          ),
      },
    ],
    [restoreMutate, restore.isPending]
  );

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="Every certificate your organisation has issued, with public verification codes."
      />

      <Card className="mb-6">
        <CardContent className="flex items-start gap-4 p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
            <Award className="size-5 text-primary" aria-hidden />
          </span>
          <p className="text-[13px] leading-relaxed text-muted">
            <span className="font-semibold text-text">How issuing works:</span> certificates are created from event
            attendance. Open a closed or completed event, mark a volunteer present or partial, then use{' '}
            <span className="font-medium text-text">Issue certificate</span>. Anyone can verify a certificate publicly
            using its code.
          </p>
        </CardContent>
      </Card>

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={data ?? []}
          loading={isLoading}
          searchPlaceholder="Search by code, volunteer or event…"
          exportFilename="certificates.csv"
          emptyState={{
            icon: Award,
            title: 'No certificates issued',
            description: 'Issue certificates from the attendance tab of a completed event.',
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onOpenChange={(open) => !open && setRevokeTarget(null)}
        title="Revoke this certificate?"
        description={
          revokeTarget
            ? `${revokeTarget.code} for ${revokeTarget.volunteerName} will fail public verification until restored.`
            : ''
        }
        confirmLabel="Revoke"
        onConfirm={() => revoke.mutateAsync(revokeTarget.id)}
      />
    </div>
  );
}

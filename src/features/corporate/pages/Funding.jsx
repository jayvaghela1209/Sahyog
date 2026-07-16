import { useMemo, useState } from 'react';
import { CircleAlert, HandCoins, ReceiptText, Timer, Trash2, Wallet } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDonationsList, useRemoveDonation } from '@/hooks/queries/useDonations';
import { useNgosList } from '@/hooks/queries/useNgos';
import { useCampaignsList } from '@/hooks/queries/useCampaigns';
import { formatINR, formatINRCompact, formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/date';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatusBadge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { DonationDialog } from '../components/DonationDialog';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'completed', label: 'Completed' },
  { value: 'processing', label: 'Processing' },
  { value: 'failed', label: 'Failed' },
];

export default function Funding() {
  const { profileId } = useAuth();
  const [status, setStatus] = useState('all');
  const [donateOpen, setDonateOpen] = useState(false);

  const allDonationsQ = useDonationsList({ companyId: profileId });
  const donationsQ = useDonationsList({
    companyId: profileId,
    status: status === 'all' ? undefined : status,
  });
  const ngosQ = useNgosList({});
  const campaignsQ = useCampaignsList({ companyId: profileId, status: 'active' });
  const removeDonation = useRemoveDonation();

  const isError = allDonationsQ.isError || donationsQ.isError;
  const retry = () => [allDonationsQ, donationsQ].forEach((q) => q.isError && q.refetch());

  const stats = useMemo(() => {
    const rows = allDonationsQ.data ?? [];
    const completed = rows.filter((d) => d.status === 'completed');
    const processing = rows.filter((d) => d.status === 'processing');
    const failed = rows.filter((d) => d.status === 'failed');
    const totalSpent = completed.reduce((sum, d) => sum + d.amount, 0);
    return {
      totalSpent,
      processingAmount: processing.reduce((sum, d) => sum + d.amount, 0),
      failedCount: failed.length,
      avgDonation: completed.length ? Math.round(totalSpent / completed.length) : 0,
    };
  }, [allDonationsQ.data]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'ngoName',
        header: 'NGO',
        cell: ({ getValue }) => <span className="font-medium text-text">{getValue()}</span>,
      },
      {
        id: 'campaignName',
        accessorFn: (row) => row.campaignName ?? 'Direct',
        header: 'Campaign',
        cell: ({ row }) =>
          row.original.campaignName ? (
            <span className="text-muted">{row.original.campaignName}</span>
          ) : (
            <span className="text-faint">Direct</span>
          ),
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        cell: ({ getValue }) => <span className="stat-figure font-medium text-text">{formatINR(getValue())}</span>,
      },
      {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{formatDate(getValue())}</span>,
      },
      {
        accessorKey: 'receiptNo',
        header: 'Receipt',
        cell: ({ getValue }) => <span className="font-mono text-xs text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      },
      {
        id: '_actions',
        header: '',
        enableSorting: false,
        enableHiding: false,
        size: 48,
        meta: { headerLabel: 'Actions' },
        cell: ({ row }) => (
          <IconButton
            label={`Delete donation ${row.original.receiptNo}`}
            size="icon-sm"
            className="text-faint hover:bg-danger-soft hover:text-danger"
            onClick={() => removeDonation(row.original.id)}
          >
            <Trash2 className="size-4" aria-hidden />
          </IconButton>
        ),
      },
    ],
    [removeDonation]
  );

  return (
    <div>
      <PageHeader
        title="Funding"
        description="Your complete CSR donation ledger — receipts, campaigns and settlement status."
        actions={
          <Button onClick={() => setDonateOpen(true)}>
            <HandCoins className="size-4" aria-hidden />
            Record donation
          </Button>
        }
      />

      {isError ? (
        <ErrorState onRetry={retry} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Total spent"
              value={formatINRCompact(stats.totalSpent)}
              icon={Wallet}
              loading={allDonationsQ.isLoading}
            />
            <StatCard
              label="Processing"
              value={formatINRCompact(stats.processingAmount)}
              icon={Timer}
              loading={allDonationsQ.isLoading}
            />
            <StatCard
              label="Failed donations"
              value={formatNumber(stats.failedCount)}
              icon={CircleAlert}
              loading={allDonationsQ.isLoading}
            />
            <StatCard
              label="Average donation"
              value={formatINRCompact(stats.avgDonation)}
              icon={ReceiptText}
              loading={allDonationsQ.isLoading}
            />
          </div>

          <DataTable
            columns={columns}
            data={donationsQ.data ?? []}
            loading={donationsQ.isLoading}
            searchPlaceholder="Search NGO, campaign or receipt…"
            exportFilename="funding-ledger.csv"
            pageSize={10}
            toolbar={
              <Select
                aria-label="Filter by status"
                size="sm"
                value={status}
                onValueChange={setStatus}
                options={STATUS_OPTIONS}
                className="w-40"
              />
            }
            emptyState={{
              icon: HandCoins,
              title: status === 'all' ? 'No donations recorded' : `No ${status} donations`,
              description: 'Every contribution you record appears here with its receipt.',
              actionLabel: 'Record donation',
              onAction: () => setDonateOpen(true),
            }}
          />
        </div>
      )}

      <DonationDialog
        open={donateOpen}
        onOpenChange={setDonateOpen}
        ngoOptions={ngosQ.data ?? []}
        ngoPicker="combobox"
        campaignOptions={campaignsQ.data ?? []}
      />
    </div>
  );
}

import { useMemo } from 'react';
import { Building2, HandCoins, Receipt } from 'lucide-react';
import { formatDate } from '@/lib/date';
import { formatINR, formatINRCompact, formatNumber } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useDonationsList } from '@/hooks/queries/useDonations';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';

const columns = [
  {
    accessorKey: 'companyName',
    header: 'Company',
    cell: ({ row }) => <span className="font-medium text-text">{row.original.companyName}</span>,
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => <span className="stat-figure font-semibold text-text">{formatINR(row.original.amount)}</span>,
  },
  {
    id: 'campaign',
    accessorFn: (row) => row.campaignName ?? 'Direct',
    header: 'Campaign',
    cell: ({ row }) => <span className="text-muted">{row.original.campaignName ?? 'Direct'}</span>,
  },
  {
    accessorKey: 'date',
    header: 'Date',
    cell: ({ row }) => <span className="whitespace-nowrap text-muted">{formatDate(row.original.date)}</span>,
  },
  {
    accessorKey: 'receiptNo',
    header: 'Receipt',
    cell: ({ row }) => <span className="stat-figure font-mono text-xs text-muted">{row.original.receiptNo}</span>,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
];

export default function Donations() {
  const { profileId } = useAuth();
  const { data, isLoading, isError, refetch } = useDonationsList({ ngoId: profileId });

  const stats = useMemo(() => {
    const rows = data ?? [];
    const completed = rows.filter((donation) => donation.status === 'completed');
    return {
      total: completed.reduce((sum, donation) => sum + donation.amount, 0),
      count: rows.length,
      companies: new Set(rows.map((donation) => donation.companyId)).size,
    };
  }, [data]);

  return (
    <div>
      <PageHeader
        title="Donations"
        description="Corporate contributions received by your organisation."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total received"
              value={formatINRCompact(stats.total)}
              icon={HandCoins}
              loading={isLoading}
            />
            <StatCard label="Donations" value={formatNumber(stats.count)} icon={Receipt} loading={isLoading} />
            <StatCard
              label="Donor companies"
              value={formatNumber(stats.companies)}
              icon={Building2}
              loading={isLoading}
            />
          </div>

          <DataTable
            columns={columns}
            data={data ?? []}
            loading={isLoading}
            searchPlaceholder="Search donations…"
            exportFilename="donations.csv"
            emptyState={{
              icon: HandCoins,
              title: 'No donations yet',
              description: 'Corporate donations to your NGO will be listed here with receipts.',
            }}
          />
        </>
      )}
    </div>
  );
}

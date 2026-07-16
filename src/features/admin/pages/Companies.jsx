import { useMemo, useState } from 'react';
import { Building2, Eye, Trash2 } from 'lucide-react';
import { formatINR, formatINRCompact, formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/date';
import { useCompaniesList, useRemoveCompany } from '@/hooks/queries/useCompanies';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Dialog, DialogBody, DialogContent, DialogHeader } from '@/components/ui/Dialog';
import { ProgressBar } from '@/components/ui/Progress';
import { RowActions } from '../components/RowActions';
import { DetailList } from '../components/DetailList';

function utilisationOf(company) {
  if (!company?.csrBudget) return 0;
  return Math.min(100, Math.round((company.csrSpent / company.csrBudget) * 100));
}

export default function Companies() {
  const [viewCompany, setViewCompany] = useState(null);
  const { data, isLoading, isError, refetch } = useCompaniesList();
  const removeCompany = useRemoveCompany();

  const rows = Array.isArray(data) ? data : [];

  const columns = useMemo(
    () => [
      {
        id: 'company',
        header: 'Company',
        accessorFn: (row) => `${row.name} ${row.industry}`,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} seed={row.original.id} size="sm" square />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">{row.original.name}</p>
              <p className="truncate text-xs text-muted">{row.original.industry}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'city',
        header: 'City',
        cell: ({ getValue }) => <span className="text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'employeeCount',
        header: 'Employees',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: 'csrBudget',
        header: 'CSR budget',
        cell: ({ getValue }) => <span className="stat-figure">{formatINRCompact(getValue())}</span>,
      },
      {
        accessorKey: 'csrSpent',
        header: 'CSR spent',
        cell: ({ getValue }) => <span className="stat-figure">{formatINRCompact(getValue())}</span>,
      },
      {
        id: 'utilisation',
        header: 'Utilisation',
        accessorFn: (row) => utilisationOf(row),
        cell: ({ row, getValue }) => (
          <div className="flex w-32 items-center gap-2.5">
            <ProgressBar
              className="flex-1"
              size="sm"
              value={row.original.csrSpent ?? 0}
              max={row.original.csrBudget || 1}
              tone={getValue() >= 90 ? 'success' : getValue() >= 50 ? 'primary' : 'warning'}
            />
            <span className="stat-figure w-9 shrink-0 text-right text-xs text-muted">{getValue()}%</span>
          </div>
        ),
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
              { label: 'View', icon: Eye, onSelect: () => setViewCompany(row.original) },
              {
                label: 'Remove',
                icon: Trash2,
                destructive: true,
                separatorBefore: true,
                onSelect: () => removeCompany(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [removeCompany]
  );

  return (
    <div>
      <PageHeader
        title="Companies"
        description="Corporate partners, their CSR budgets and spending on the platform."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search companies, industries or cities…"
          exportFilename="companies.csv"
          emptyState={{
            icon: Building2,
            title: 'No companies yet',
            description: 'Corporate partners will appear here once they sign up.',
          }}
        />
      )}

      <Dialog open={Boolean(viewCompany)} onOpenChange={(open) => !open && setViewCompany(null)}>
        <DialogContent size="lg">
          <DialogHeader title={viewCompany?.name} description={viewCompany?.industry}>
            <div className="mt-2">
              <ProgressBar
                label="CSR budget utilisation"
                value={viewCompany?.csrSpent ?? 0}
                max={viewCompany?.csrBudget || 1}
                size="sm"
              />
            </div>
          </DialogHeader>
          <DialogBody className="pb-6">
            <DetailList
              items={[
                { label: 'About', value: viewCompany?.about },
                { label: 'City', value: viewCompany?.city },
                { label: 'Employees', value: <span className="stat-figure">{formatNumber(viewCompany?.employeeCount)}</span> },
                { label: 'CSR budget', value: <span className="stat-figure">{formatINR(viewCompany?.csrBudget)}</span> },
                { label: 'CSR spent', value: <span className="stat-figure">{formatINR(viewCompany?.csrSpent)}</span> },
                {
                  label: 'Compliance year end',
                  value: viewCompany?.complianceYearEnd && formatDate(viewCompany.complianceYearEnd),
                },
                { label: 'Contact', value: viewCompany?.contactName },
                {
                  label: 'Focus areas',
                  value: (viewCompany?.focusAreas ?? []).length > 0 && (
                    <span className="flex flex-wrap gap-1.5">
                      {viewCompany.focusAreas.map((area) => (
                        <Badge key={area} tone="outline">
                          {area}
                        </Badge>
                      ))}
                    </span>
                  ),
                },
              ]}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}

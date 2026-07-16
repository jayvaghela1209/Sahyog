import { motion } from 'framer-motion';
import { Download, FileSpreadsheet, FileText, FolderDown, Megaphone, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDonationsList } from '@/hooks/queries/useDonations';
import { useCompany, useEmployees } from '@/hooks/queries/useCompanies';
import { useCampaignsList } from '@/hooks/queries/useCampaigns';
import { useReportsList } from '@/hooks/queries/useReports';
import { downloadCsv } from '@/lib/csv';
import { downloadHtml } from '@/lib/download';
import { formatNumber } from '@/lib/format';
import { formatDate, fromNow } from '@/lib/date';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { buildReportHtml, reportFileName } from '../components/reportHtml';

function DownloadCard({ icon: Icon, badge, title, description, meta, onDownload, disabled, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.04 }}
      className="h-full"
    >
      <Card interactive className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft">
            <Icon className="size-5 text-primary" aria-hidden />
          </span>
          <Badge tone={badge === 'CSV' ? 'info' : 'accent'}>{badge}</Badge>
        </div>
        <h3 className="mt-4 text-[15px] font-semibold text-text">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p>
        <p className="mt-auto pt-3 text-xs text-faint">{meta}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={onDownload} disabled={disabled}>
          <Download className="size-4" aria-hidden />
          Download
        </Button>
      </Card>
    </motion.div>
  );
}

export default function Downloads() {
  const { user, profileId } = useAuth();
  const donationsQ = useDonationsList({ companyId: profileId });
  const employeesQ = useEmployees(profileId);
  const campaignsQ = useCampaignsList({ companyId: profileId });
  const reportsQ = useReportsList({ ownerId: user?.id });
  const companyQ = useCompany(profileId);

  const queries = [donationsQ, employeesQ, campaignsQ, reportsQ];
  const isError = queries.some((q) => q.isError);
  const isLoading = queries.some((q) => q.isLoading);
  const retry = () => queries.forEach((q) => q.isError && q.refetch());

  const donations = donationsQ.data ?? [];
  const employees = employeesQ.data ?? [];
  const campaigns = campaignsQ.data ?? [];
  const readyReports = (reportsQ.data ?? []).filter((r) => r.status === 'ready');

  const csvCards = [
    {
      icon: FileSpreadsheet,
      title: 'Funding ledger (CSV)',
      description: 'Every donation with NGO, amount, date, receipt number and settlement status.',
      meta: `${formatNumber(donations.length)} rows`,
      disabled: donations.length === 0,
      onDownload: () =>
        downloadCsv(
          donations,
          [
            { key: 'ngoName', header: 'NGO' },
            { key: 'amount', header: 'Amount (INR)' },
            { key: 'date', header: 'Date', format: (v) => formatDate(v) },
            { key: 'receiptNo', header: 'Receipt no.' },
            { key: 'status', header: 'Status' },
          ],
          'funding-ledger.csv'
        ),
    },
    {
      icon: Users,
      title: 'Employee volunteering (CSV)',
      description: 'Workforce engagement roster — events completed and volunteering hours per employee.',
      meta: `${formatNumber(employees.length)} rows`,
      disabled: employees.length === 0,
      onDownload: () =>
        downloadCsv(
          employees,
          [
            { key: 'name', header: 'Name' },
            { key: 'city', header: 'City' },
            { key: 'eventsCompleted', header: 'Events completed' },
            { key: 'totalHours', header: 'Total hours' },
          ],
          'employee-volunteering.csv'
        ),
    },
    {
      icon: Megaphone,
      title: 'Campaign summary (CSV)',
      description: 'All campaigns with goals, funds raised, progress, partner count and timeline.',
      meta: `${formatNumber(campaigns.length)} rows`,
      disabled: campaigns.length === 0,
      onDownload: () =>
        downloadCsv(
          campaigns,
          [
            { key: 'name', header: 'Campaign' },
            { key: 'status', header: 'Status' },
            { key: 'goalAmount', header: 'Goal (INR)' },
            { key: 'raised', header: 'Raised (INR)' },
            { key: 'progress', header: 'Progress (%)' },
            { key: 'ngoIds', header: 'Partner NGOs', format: (v) => (v ?? []).length },
            { key: 'startsAt', header: 'Starts', format: (v) => formatDate(v) },
            { key: 'endsAt', header: 'Ends', format: (v) => formatDate(v) },
          ],
          'campaign-summary.csv'
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Downloads"
        description="Export-ready data extracts and generated reports, all in one place."
      />

      {isError ? (
        <ErrorState onRetry={retry} />
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="size-11 rounded-xl" />
              <Skeleton className="mt-4 h-4.5 w-2/3" />
              <Skeleton className="mt-2.5 h-3.5 w-full" />
              <Skeleton className="mt-5 h-8.5 w-28" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Data extracts</h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {csvCards.map((card, index) => (
                <DownloadCard key={card.title} badge="CSV" index={index} {...card} />
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Generated reports</h2>
            {readyReports.length === 0 ? (
              <EmptyState
                compact
                icon={FolderDown}
                title="No reports available"
                description="Reports you generate on the Reports page appear here, ready to download."
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {readyReports.map((report, index) => (
                  <DownloadCard
                    key={report.id}
                    icon={FileText}
                    badge="HTML"
                    index={index}
                    title={report.title}
                    description={`Standalone report for ${report.period} — open in any browser or attach to board packs.`}
                    meta={`Generated ${fromNow(report.generatedAt)}`}
                    onDownload={() =>
                      downloadHtml(buildReportHtml(report, companyQ.data?.name ?? ''), reportFileName(report))
                    }
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

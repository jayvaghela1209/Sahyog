import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, CircleDashed, Info, PiggyBank, Target, Wallet } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany, useCompanyStats } from '@/hooks/queries/useCompanies';
import { useCompanyAnalytics } from '@/hooks/queries/useAnalytics';
import { useReportsList } from '@/hooks/queries/useReports';
import { formatINR, formatINRCompact } from '@/lib/format';
import { dayjs, formatDate } from '@/lib/date';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/Progress';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { BarChart } from '@/components/charts/BarChart';

const fadeUp = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

function BudgetCard({ icon: Icon, label, sub, value, loading, children, delay = 0 }) {
  return (
    <motion.div {...fadeUp} transition={{ duration: 0.25, delay }}>
      <Card interactive className="h-full p-6">
        {loading ? (
          <>
            <Skeleton className="h-4 w-28" />
            <Skeleton className="mt-4 h-9 w-36" />
            <Skeleton className="mt-3 h-3.5 w-24" />
          </>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted">{label}</p>
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft">
                <Icon className="size-5 text-primary" aria-hidden />
              </span>
            </div>
            <p className="stat-figure mt-2 text-3xl font-bold leading-tight text-text">{value}</p>
            {sub && <p className="mt-1.5 text-[13px] text-faint">{sub}</p>}
            {children}
          </>
        )}
      </Card>
    </motion.div>
  );
}

export default function CsrOverview() {
  const { user, profileId } = useAuth();
  const companyQ = useCompany(profileId);
  const statsQ = useCompanyStats(profileId);
  const analyticsQ = useCompanyAnalytics(profileId);
  const reportsQ = useReportsList({ ownerId: user?.id });

  const queries = [companyQ, statsQ, analyticsQ, reportsQ];
  const isError = queries.some((q) => q.isError);
  const retry = () => queries.forEach((q) => q.isError && q.refetch());

  const company = companyQ.data;
  const stats = statsQ.data;
  const budget = stats?.csrBudget ?? 0;
  const spent = stats?.csrSpent ?? 0;
  const remaining = Math.max(0, budget - spent);
  const utilisation = stats?.budgetUtilisation ?? 0;
  const hasReport = (reportsQ.data ?? []).length > 0;
  const fyLabel = company ? `FY${dayjs(company.complianceYearEnd).format('YY')}` : 'FY';

  const quarterly = useMemo(() => {
    const months = analyticsQ.data?.monthlySpend ?? [];
    return Array.from({ length: Math.min(4, Math.ceil(months.length / 3)) }, (_, i) => {
      const chunk = months.slice(i * 3, i * 3 + 3);
      return {
        quarter: `Q${i + 1}`,
        spend: chunk.reduce((sum, m) => sum + m.spend, 0),
      };
    });
  }, [analyticsQ.data]);

  const checklist = [
    { label: 'CSR committee constituted', hint: 'Board committee registered with roles assigned', state: 'done' },
    { label: 'Annual action plan filed', hint: 'Programme plan approved for the financial year', state: 'done' },
    {
      label: '≥2% average net profit committed',
      hint: 'Statutory minimum committed to CSR activities',
      state: budget > 0 ? 'done' : 'pending',
    },
    {
      label: 'Funds utilised',
      hint: `${utilisation}% of the committed budget deployed`,
      state: utilisation >= 85 ? 'done' : 'progress',
    },
    {
      label: 'Impact report generated',
      hint: hasReport ? 'Latest report available in Reports' : 'Generate one from the Reports page',
      state: hasReport ? 'done' : 'pending',
    },
  ];

  return (
    <div>
      <PageHeader
        title="CSR overview"
        description={`Section 135 compliance snapshot for ${company?.name ?? 'your company'} — budget, utilisation and checklist.`}
      />

      {isError ? (
        <ErrorState onRetry={retry} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <BudgetCard
              icon={Wallet}
              label={`CSR budget ${fyLabel}`}
              value={formatINRCompact(budget)}
              sub={`${formatINR(budget)} committed`}
              loading={statsQ.isLoading || companyQ.isLoading}
            />
            <BudgetCard
              icon={Target}
              label="Utilised"
              value={formatINRCompact(spent)}
              loading={statsQ.isLoading || companyQ.isLoading}
              delay={0.05}
            >
              <ProgressBar
                className="mt-3"
                value={spent}
                max={budget || 1}
                tone={utilisation >= 85 ? 'success' : 'primary'}
                label="Of budget"
              />
            </BudgetCard>
            <BudgetCard
              icon={PiggyBank}
              label="Remaining"
              value={formatINRCompact(remaining)}
              sub={`To deploy before ${formatDate(company?.complianceYearEnd)}`}
              loading={statsQ.isLoading || companyQ.isLoading}
              delay={0.1}
            />
          </div>

          <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.1 }}>
            <Card>
              <CardHeader>
                <CardTitle>Quarterly spend</CardTitle>
                <CardDescription>Completed donations grouped into three-month buckets</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsQ.isLoading ? (
                  <Skeleton className="h-56 w-full" />
                ) : (
                  <BarChart
                    data={quarterly}
                    xKey="quarter"
                    series={[{ key: 'spend', name: 'Spend' }]}
                    height={224}
                    yFormatter={formatINRCompact}
                    formatter={formatINR}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid items-start gap-6 lg:grid-cols-3">
            <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.15 }} className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Compliance checklist</CardTitle>
                  <CardDescription>Live view of your Section 135 obligations</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  {statsQ.isLoading || reportsQ.isLoading ? (
                    <SkeletonText lines={5} />
                  ) : (
                    <ul className="divide-y divide-border">
                      {checklist.map((item) => (
                        <li key={item.label} className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0">
                          {item.state === 'done' ? (
                            <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden />
                          ) : item.state === 'progress' ? (
                            <CircleDashed className="size-5 shrink-0 text-warning" aria-hidden />
                          ) : (
                            <Circle className="size-5 shrink-0 text-faint" aria-hidden />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-text">{item.label}</p>
                            <p className="text-[13px] text-muted">{item.hint}</p>
                          </div>
                          <Badge
                            tone={item.state === 'done' ? 'success' : item.state === 'progress' ? 'warning' : 'neutral'}
                          >
                            {item.state === 'done' ? 'Done' : item.state === 'progress' ? 'In progress' : 'Pending'}
                          </Badge>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.2 }} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Focus areas</CardTitle>
                  <CardDescription>Schedule VII causes your programme supports</CardDescription>
                </CardHeader>
                <CardContent>
                  {companyQ.isLoading ? (
                    <SkeletonText lines={3} />
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-1.5">
                        {(company?.focusAreas ?? []).map((area) => (
                          <Badge key={area} tone="accent">
                            {area}
                          </Badge>
                        ))}
                      </div>
                      <p className="mt-4 text-[13px] leading-relaxed text-muted">
                        Donations and employee volunteering aligned to these causes count toward your CSR
                        disclosures. Update focus areas in Settings as your programme evolves.
                      </p>
                    </>
                  )}
                </CardContent>
              </Card>

              <div className="flex items-start gap-3 rounded-card border border-info/30 bg-info-soft p-4">
                <Info className="mt-0.5 size-4.5 shrink-0 text-info" aria-hidden />
                <p className="text-[13px] leading-relaxed text-text">
                  Sahayog assists with Schedule VII alignment — consult your auditor for statutory filings.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}

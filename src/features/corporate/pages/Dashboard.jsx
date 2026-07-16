import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock4,
  HandCoins,
  Inbox,
  Megaphone,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useCompany, useCompanyStats } from '@/hooks/queries/useCompanies';
import { useCompanyAnalytics } from '@/hooks/queries/useAnalytics';
import { useDonationsList } from '@/hooks/queries/useDonations';
import { useCampaignsList } from '@/hooks/queries/useCampaigns';
import { formatINR, formatINRCompact, formatHours, formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/date';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Progress';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { AreaChart } from '@/components/charts/AreaChart';

const fadeUp = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

export default function Dashboard() {
  const { user, profileId } = useAuth();
  const statsQ = useCompanyStats(profileId);
  const companyQ = useCompany(profileId);
  const analyticsQ = useCompanyAnalytics(profileId);
  const donationsQ = useDonationsList({ companyId: profileId });
  const campaignsQ = useCampaignsList({ companyId: profileId, status: 'active' });

  const queries = [statsQ, companyQ, analyticsQ, donationsQ, campaignsQ];
  const isError = queries.some((q) => q.isError);
  const retry = () => queries.forEach((q) => q.isError && q.refetch());

  const stats = statsQ.data;
  const company = companyQ.data;
  const monthlySpend = analyticsQ.data?.monthlySpend ?? [];
  const recentDonations = (donationsQ.data ?? []).slice(0, 5);
  const activeCampaigns = (campaignsQ.data ?? []).slice(0, 3);

  const last = monthlySpend.at(-1)?.spend ?? 0;
  const prev = monthlySpend.at(-2)?.spend ?? 0;
  const spendDelta = prev > 0 ? Math.round(((last - prev) / prev) * 100) : undefined;
  const utilisation = stats?.budgetUtilisation ?? 0;

  const statCards = [
    {
      label: 'CSR spent',
      value: formatINRCompact(stats?.csrSpent),
      icon: HandCoins,
      delta: spendDelta,
      spark: monthlySpend.length ? monthlySpend.map((m) => m.spend) : undefined,
    },
    { label: 'Budget utilisation', value: `${utilisation}%`, icon: Wallet },
    { label: 'Employee participation', value: `${stats?.participationRate ?? 0}%`, icon: Users },
    { label: 'Employee hours', value: formatHours(stats?.employeeHours), icon: Clock4 },
    { label: 'Active campaigns', value: formatNumber(stats?.activeCampaigns), icon: Megaphone },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(' ')[0] ?? 'there'}`}
        description="Your CSR programme at a glance — spend, participation and campaign momentum."
      />

      {isError ? (
        <ErrorState onRetry={retry} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {statCards.map((card) => (
              <StatCard key={card.label} loading={statsQ.isLoading} {...card} />
            ))}
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-3">
            {/* LEFT — spend trend + recent donations */}
            <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.05 }} className="space-y-6 lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>CSR spend — last 12 months</CardTitle>
                  <CardDescription>Completed donations across all NGO partners</CardDescription>
                </CardHeader>
                <CardContent>
                  {analyticsQ.isLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <AreaChart
                      data={monthlySpend}
                      xKey="month"
                      series={[{ key: 'spend', name: 'Spend' }]}
                      height={256}
                      yFormatter={formatINRCompact}
                      formatter={formatINR}
                    />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex-row items-center justify-between gap-3">
                  <div>
                    <CardTitle>Recent donations</CardTitle>
                    <CardDescription>Latest contributions from your CSR ledger</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={PATHS.corporate.funding}>
                      View all
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {donationsQ.isLoading ? (
                    <SkeletonText lines={5} />
                  ) : recentDonations.length === 0 ? (
                    <EmptyState
                      compact
                      icon={Inbox}
                      title="No donations yet"
                      description="Record your first donation from the NGO directory."
                    />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[480px] text-sm">
                        <thead>
                          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                            <th className="pb-2.5 pr-4 font-semibold">NGO</th>
                            <th className="pb-2.5 pr-4 font-semibold">Amount</th>
                            <th className="pb-2.5 pr-4 font-semibold">Date</th>
                            <th className="pb-2.5 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {recentDonations.map((donation) => (
                            <tr key={donation.id}>
                              <td className="max-w-52 truncate py-3 pr-4 font-medium text-text">{donation.ngoName}</td>
                              <td className="stat-figure py-3 pr-4 text-text">{formatINR(donation.amount)}</td>
                              <td className="whitespace-nowrap py-3 pr-4 text-muted">{formatDate(donation.date)}</td>
                              <td className="py-3">
                                <StatusBadge status={donation.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* RIGHT — compliance + active campaigns */}
            <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.1 }} className="space-y-6">
              <Card>
                <CardHeader className="flex-row items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft">
                    <ShieldCheck className="size-4.5 text-primary" aria-hidden />
                  </span>
                  <div>
                    <CardTitle>Compliance</CardTitle>
                    <CardDescription>
                      {companyQ.isLoading ? 'Loading…' : `FY ends ${formatDate(company?.complianceYearEnd)}`}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-5">
                  {companyQ.isLoading || statsQ.isLoading ? (
                    <SkeletonText lines={4} />
                  ) : (
                    <>
                      <div>
                        <ProgressBar
                          label="Budget utilised"
                          value={stats?.csrSpent ?? 0}
                          max={stats?.csrBudget || 1}
                          tone={utilisation >= 85 ? 'success' : 'primary'}
                        />
                        <div className="mt-1.5 flex items-center justify-between text-xs text-faint">
                          <span>
                            <span className="stat-figure font-medium text-text">{formatINRCompact(stats?.csrSpent)}</span>{' '}
                            spent
                          </span>
                          <span>
                            <span className="stat-figure font-medium text-text">{formatINRCompact(stats?.csrBudget)}</span>{' '}
                            budget
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[13px] font-medium text-text">Focus areas</p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(company?.focusAreas ?? []).map((area) => (
                            <Badge key={area} tone="primary">
                              {area}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex-row items-center justify-between gap-3">
                  <div>
                    <CardTitle>Active campaigns</CardTitle>
                    <CardDescription>Progress toward funding goals</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={PATHS.corporate.campaigns}>
                      All
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="space-y-5">
                  {campaignsQ.isLoading ? (
                    <SkeletonText lines={4} />
                  ) : activeCampaigns.length === 0 ? (
                    <EmptyState
                      compact
                      icon={Megaphone}
                      title="No active campaigns"
                      description="Launch a campaign to pool donations behind a cause."
                    />
                  ) : (
                    activeCampaigns.map((campaign) => (
                      <div key={campaign.id}>
                        <div className="flex items-center justify-between gap-3">
                          <Link
                            to={PATHS.corporate.campaignDetail(campaign.id)}
                            className="truncate text-sm font-medium text-text transition-colors hover:text-primary"
                          >
                            {campaign.name}
                          </Link>
                          <span className="stat-figure shrink-0 text-xs text-muted">{campaign.progress}%</span>
                        </div>
                        <ProgressBar
                          className="mt-1.5"
                          size="sm"
                          value={campaign.raised}
                          max={campaign.goalAmount || 1}
                        />
                        <p className="mt-1.5 text-xs text-faint">
                          <span className="stat-figure font-medium text-text">{formatINRCompact(campaign.raised)}</span> of{' '}
                          {formatINRCompact(campaign.goalAmount)} raised
                        </p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}

import { motion } from 'framer-motion';
import { Clock4, HeartHandshake, PieChart, ReceiptText, TrendingUp, Users } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompanyStats } from '@/hooks/queries/useCompanies';
import { useCompanyAnalytics } from '@/hooks/queries/useAnalytics';
import { formatCompact, formatHours, formatINR, formatINRCompact, formatNumber } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';

const fadeUp = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

export default function Analytics() {
  const { profileId } = useAuth();
  const statsQ = useCompanyStats(profileId);
  const analyticsQ = useCompanyAnalytics(profileId);

  const isError = statsQ.isError || analyticsQ.isError;
  const retry = () => [statsQ, analyticsQ].forEach((q) => q.isError && q.refetch());

  const stats = statsQ.data;
  const monthlySpend = analyticsQ.data?.monthlySpend ?? [];
  const byNgo = analyticsQ.data?.byNgo ?? [];
  const hoursByCause = analyticsQ.data?.hoursByCause ?? [];
  const totalCauseHours = hoursByCause.reduce((sum, d) => sum + d.value, 0);

  const statCards = [
    { label: 'NGO partners', value: formatNumber(stats?.ngoPartners), icon: HeartHandshake },
    { label: 'Donations made', value: formatNumber(stats?.donationCount), icon: ReceiptText },
    { label: 'Employee hours', value: formatHours(stats?.employeeHours), icon: Clock4 },
    { label: 'Participation rate', value: `${stats?.participationRate ?? 0}%`, icon: Users },
  ];

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="Where your CSR rupees and volunteer hours go — trends, partners and causes."
      />

      {isError ? (
        <ErrorState onRetry={retry} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((card) => (
              <StatCard key={card.label} loading={statsQ.isLoading} {...card} />
            ))}
          </div>

          <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.05 }}>
            <Card>
              <CardHeader>
                <CardTitle>Monthly CSR spend</CardTitle>
                <CardDescription>Completed donations over the last 12 months</CardDescription>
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
          </motion.div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.1 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Top NGO partners</CardTitle>
                  <CardDescription>Cumulative completed donations by organisation</CardDescription>
                </CardHeader>
                <CardContent>
                  {analyticsQ.isLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : byNgo.length === 0 ? (
                    <EmptyState
                      compact
                      icon={TrendingUp}
                      title="No donation data yet"
                      description="Record donations to see your top partners here."
                    />
                  ) : (
                    <BarChart
                      data={byNgo}
                      xKey="name"
                      layout="vertical"
                      series={[{ key: 'value', name: 'Donated' }]}
                      height={264}
                      formatter={formatINR}
                      yFormatter={formatINRCompact}
                    />
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div {...fadeUp} transition={{ duration: 0.25, delay: 0.15 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Employee hours by cause</CardTitle>
                  <CardDescription>Where your workforce volunteers its time</CardDescription>
                </CardHeader>
                <CardContent>
                  {analyticsQ.isLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : hoursByCause.length === 0 ? (
                    <EmptyState
                      compact
                      icon={PieChart}
                      title="No volunteering hours yet"
                      description="Hours appear once employees attend events."
                    />
                  ) : (
                    <DonutChart
                      data={hoursByCause}
                      height={224}
                      centerValue={formatCompact(totalCauseHours)}
                      centerLabel="hours"
                      formatter={formatHours}
                    />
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

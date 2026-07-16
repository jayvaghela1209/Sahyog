import { motion } from 'framer-motion';
import { ChartPie, Clock } from 'lucide-react';
import { formatNumber, formatPercent } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useNgoAnalytics } from '@/hooks/queries/useAnalytics';
import { useNgoStats } from '@/hooks/queries/useNgos';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';

function RingStat({ label, description, value, tone, loading }) {
  if (loading) {
    return (
      <Card className="p-5">
        <div className="flex items-center gap-5">
          <Skeleton className="size-21 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      </Card>
    );
  }
  return (
    <Card interactive className="p-5">
      <div className="flex items-center gap-5">
        <ProgressRing value={value} max={100} size={84} strokeWidth={9} tone={tone}>
          <span className="stat-figure text-base font-bold text-text">{formatPercent(value)}</span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-text">{label}</p>
          <p className="mt-1 text-[13px] leading-snug text-muted">{description}</p>
        </div>
      </div>
    </Card>
  );
}

export default function Analytics() {
  const { profileId } = useAuth();
  const analytics = useNgoAnalytics(profileId);
  const stats = useNgoStats(profileId);

  const monthly = analytics.data?.monthly ?? [];
  const byCategory = analytics.data?.byCategory ?? [];
  const totalEvents = byCategory.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="How your programs convert interest into impact."
      />

      {analytics.isError ? (
        <ErrorState onRetry={analytics.refetch} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <RingStat
              label="Fill rate"
              description="Capacity filled across completed events"
              value={analytics.data?.fillRate ?? 0}
              tone="primary"
              loading={analytics.isLoading}
            />
            <RingStat
              label="Acceptance rate"
              description="Applications you accepted overall"
              value={analytics.data?.acceptanceRate ?? 0}
              tone="accent"
              loading={analytics.isLoading}
            />
            <StatCard
              label="Volunteer hours"
              value={formatNumber(stats.data?.volunteerHours)}
              icon={Clock}
              loading={stats.isLoading}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            className="mt-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Applications & hours</CardTitle>
                <CardDescription>Monthly applications received and volunteer hours delivered.</CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                {analytics.isLoading ? (
                  <Skeleton className="h-70 w-full" />
                ) : (
                  <AreaChart
                    data={monthly}
                    xKey="month"
                    series={[
                      { key: 'applications', name: 'Applications' },
                      { key: 'hours', name: 'Hours' },
                    ]}
                    height={280}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>

          <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Events by category</CardTitle>
                  <CardDescription>Where your programming effort goes.</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  {analytics.isLoading ? (
                    <Skeleton className="h-56 w-full" />
                  ) : byCategory.length === 0 ? (
                    <EmptyState
                      compact
                      icon={ChartPie}
                      title="No events yet"
                      description="Category breakdown appears once you host events."
                    />
                  ) : (
                    <DonutChart
                      data={byCategory}
                      height={220}
                      centerValue={formatNumber(totalEvents)}
                      centerLabel="events"
                    />
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.15 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Monthly volunteer hours</CardTitle>
                  <CardDescription>Hours facilitated month over month.</CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  {analytics.isLoading ? (
                    <Skeleton className="h-56 w-full" />
                  ) : (
                    <BarChart
                      data={monthly}
                      xKey="month"
                      series={[{ key: 'hours', name: 'Hours', colorIndex: 1 }]}
                      height={220}
                    />
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}

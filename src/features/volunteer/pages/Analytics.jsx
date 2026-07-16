import { CalendarCheck2, ChartPie, Clock } from 'lucide-react';
import { formatHours, formatNumber, formatPercent } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useVolunteerAnalytics } from '@/hooks/queries/useAnalytics';
import { useVolunteerStats } from '@/hooks/queries/useVolunteers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatCard } from '@/components/shared/StatCard';

function ChartSkeleton({ height = 256 }) {
  return <Skeleton style={{ height }} className="w-full" />;
}

export default function Analytics() {
  const { profileId } = useAuth();
  const analyticsQuery = useVolunteerAnalytics(profileId);
  const statsQuery = useVolunteerStats(profileId);

  const analytics = analyticsQuery.data;
  const stats = statsQuery.data;
  const monthly = analytics?.monthly ?? [];
  const byCategory = analytics?.byCategory ?? [];
  const categoryTotal = byCategory.reduce((sum, entry) => sum + entry.value, 0);

  const isError = analyticsQuery.isError || statsQuery.isError;
  const retry = () => {
    if (analyticsQuery.isError) analyticsQuery.refetch();
    if (statsQuery.isError) statsQuery.refetch();
  };

  return (
    <div>
      <PageHeader
        title="My analytics"
        description="How your volunteering adds up — hours, events and the causes you show up for."
      />

      {isError ? (
        <ErrorState onRetry={retry} className="rounded-card border border-border bg-surface" />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total hours"
              value={formatHours(stats?.totalHours)}
              icon={Clock}
              spark={monthly.map((row) => row.hours)}
              loading={statsQuery.isLoading || analyticsQuery.isLoading}
            />
            <StatCard
              label="Events completed"
              value={formatNumber(stats?.eventsCompleted)}
              icon={CalendarCheck2}
              spark={monthly.map((row) => row.events)}
              loading={statsQuery.isLoading || analyticsQuery.isLoading}
            />
            {analyticsQuery.isLoading ? (
              <Card className="p-5">
                <Skeleton className="h-3.5 w-28" />
                <div className="mt-3 flex items-center gap-4">
                  <Skeleton className="size-18 rounded-full" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
              </Card>
            ) : (
              <Card interactive className="flex items-center gap-5 p-5">
                <ProgressRing value={analytics?.attendanceRate ?? 0} max={100} size={76} strokeWidth={7} tone="success">
                  <span className="stat-figure text-sm font-bold text-text">
                    {formatPercent(analytics?.attendanceRate ?? 0)}
                  </span>
                </ProgressRing>
                <div>
                  <p className="text-[13px] font-medium text-muted">Attendance rate</p>
                  <p className="mt-1 text-[13px] leading-snug text-faint">
                    Sessions you showed up for, out of everything marked.
                  </p>
                </div>
              </Card>
            )}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Hours over time</CardTitle>
                <CardDescription>Volunteer hours logged in the last 8 months.</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsQuery.isLoading ? (
                  <ChartSkeleton />
                ) : (
                  <AreaChart
                    data={monthly}
                    xKey="month"
                    series={[{ key: 'hours', name: 'Hours' }]}
                    height={256}
                    formatter={(value) => formatHours(value)}
                  />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Events per month</CardTitle>
                <CardDescription>Events you attended each month.</CardDescription>
              </CardHeader>
              <CardContent>
                {analyticsQuery.isLoading ? (
                  <ChartSkeleton />
                ) : (
                  <BarChart
                    data={monthly}
                    xKey="month"
                    series={[{ key: 'events', name: 'Events', colorIndex: 1 }]}
                    height={256}
                  />
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Hours by category</CardTitle>
              <CardDescription>Where your volunteering time goes.</CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsQuery.isLoading ? (
                <ChartSkeleton height={224} />
              ) : byCategory.length === 0 ? (
                <EmptyState
                  compact
                  icon={ChartPie}
                  title="No category data yet"
                  description="Attend a few events and your split by category will appear here."
                />
              ) : (
                <DonutChart
                  data={byCategory}
                  formatter={(value) => formatHours(value)}
                  centerValue={formatNumber(categoryTotal)}
                  centerLabel="hours"
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

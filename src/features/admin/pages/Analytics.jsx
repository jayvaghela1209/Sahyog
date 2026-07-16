import { motion } from 'framer-motion';
import { CalendarDays, ClipboardList, Clock, Users } from 'lucide-react';
import { formatNumber } from '@/lib/format';
import { usePlatformAnalytics } from '@/hooks/queries/useAnalytics';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { AreaChart } from '@/components/charts/AreaChart';
import { BarChart } from '@/components/charts/BarChart';
import { DonutChart } from '@/components/charts/DonutChart';

function ChartCard({ title, description, loading, empty, children, className }) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : empty ? (
          <EmptyState compact icon={CalendarDays} title="No data yet" />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

export default function Analytics() {
  const { data, isLoading, isError, refetch } = usePlatformAnalytics();

  const totals = data?.totals;
  const monthly = data?.monthly ?? [];
  const topCauses = data?.topCauses ?? [];
  const topCities = data?.topCities ?? [];

  return (
    <div>
      <PageHeader
        title="Platform analytics"
        description="Growth, engagement and distribution trends across the whole platform."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Volunteers"
              value={formatNumber(totals?.volunteers)}
              icon={Users}
              spark={monthly.map((m) => m.volunteers)}
              loading={isLoading}
            />
            <StatCard
              label="Events"
              value={formatNumber(totals?.events)}
              icon={CalendarDays}
              spark={monthly.map((m) => m.events)}
              loading={isLoading}
            />
            <StatCard
              label="Applications"
              value={formatNumber(totals?.applications)}
              icon={ClipboardList}
              spark={monthly.map((m) => m.applications)}
              loading={isLoading}
            />
            <StatCard
              label="Volunteer hours"
              value={formatNumber(totals?.hours)}
              icon={Clock}
              spark={monthly.map((m) => m.hours)}
              loading={isLoading}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid gap-6 lg:grid-cols-2"
          >
            <ChartCard
              title="Growth"
              description="Volunteers and applications, month over month."
              loading={isLoading}
              empty={monthly.length === 0}
              className="lg:col-span-2"
            >
              <AreaChart
                data={monthly}
                xKey="month"
                height={272}
                series={[
                  { key: 'volunteers', name: 'Volunteers' },
                  { key: 'applications', name: 'Applications' },
                ]}
                formatter={(v) => formatNumber(v)}
              />
            </ChartCard>

            <ChartCard
              title="Monthly volunteer hours"
              description="Hours contributed across all events."
              loading={isLoading}
              empty={monthly.length === 0}
            >
              <BarChart
                data={monthly}
                xKey="month"
                height={256}
                series={[{ key: 'hours', name: 'Hours' }]}
                formatter={(v) => formatNumber(v)}
              />
            </ChartCard>

            <ChartCard
              title="Top causes"
              description="Causes with the most events."
              loading={isLoading}
              empty={topCauses.length === 0}
            >
              <BarChart
                data={topCauses}
                xKey="name"
                layout="vertical"
                height={256}
                series={[{ key: 'value', name: 'Events', colorIndex: 1 }]}
                formatter={(v) => formatNumber(v)}
              />
            </ChartCard>

            <ChartCard
              title="Volunteers by city"
              description="Where the volunteer community is concentrated."
              loading={isLoading}
              empty={topCities.length === 0}
              className="lg:col-span-2"
            >
              <DonutChart
                data={topCities}
                height={232}
                centerLabel="Volunteers"
                centerValue={formatNumber(topCities.reduce((sum, c) => sum + c.value, 0))}
                formatter={(v) => formatNumber(v)}
              />
            </ChartCard>
          </motion.div>
        </div>
      )}
    </div>
  );
}

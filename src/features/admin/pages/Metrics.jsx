import { motion } from 'framer-motion';
import {
  Award,
  Building2,
  CalendarDays,
  ClipboardList,
  Clock,
  Gauge,
  HandCoins,
  HeartHandshake,
  Users,
} from 'lucide-react';
import { formatINR, formatINRCompact, formatNumber } from '@/lib/format';
import { usePlatformAnalytics } from '@/hooks/queries/useAnalytics';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { DataTable } from '@/components/shared/DataTable';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/Progress';
import { Badge } from '@/components/ui/Badge';
import { StatTile } from '../components/StatTile';

const TILES = [
  { key: 'volunteers', label: 'Volunteers', icon: Users, tone: 'primary', format: formatNumber },
  { key: 'ngos', label: 'NGOs', icon: HeartHandshake, tone: 'accent', format: formatNumber },
  { key: 'companies', label: 'Companies', icon: Building2, tone: 'info', format: formatNumber },
  { key: 'events', label: 'Events', icon: CalendarDays, tone: 'primary', format: formatNumber },
  { key: 'applications', label: 'Applications', icon: ClipboardList, tone: 'info', format: formatNumber },
  { key: 'certificates', label: 'Certificates', icon: Award, tone: 'success', format: formatNumber },
  { key: 'hours', label: 'Volunteer hours', icon: Clock, tone: 'warning', format: formatNumber },
  { key: 'donations', label: 'Donations', icon: HandCoins, tone: 'accent', format: formatINRCompact },
];

const GAUGES = [
  { label: 'API latency', value: 96, max: 100, display: '96', hint: 'Healthy', tone: 'success' },
  { label: 'Uptime', value: 99.98, max: 100, display: '99.98%', hint: 'Last 30 days', tone: 'primary' },
  { label: 'Queue', value: 12, max: 50, display: '12', hint: 'Jobs waiting', tone: 'warning' },
];

const monthlyColumns = [
  { accessorKey: 'month', header: 'Month', cell: ({ getValue }) => <span className="font-medium text-text">{getValue()}</span> },
  { accessorKey: 'volunteers', header: 'Volunteers', cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span> },
  { accessorKey: 'events', header: 'Events', cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span> },
  { accessorKey: 'applications', header: 'Applications', cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span> },
  { accessorKey: 'hours', header: 'Hours', cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span> },
  { accessorKey: 'donations', header: 'Donations', cell: ({ getValue }) => <span className="stat-figure">{formatINR(getValue())}</span> },
];

export default function Metrics() {
  const { data, isLoading, isError, refetch } = usePlatformAnalytics();
  const totals = data?.totals ?? {};
  const monthly = data?.monthly ?? [];

  return (
    <div>
      <PageHeader
        title="Platform metrics"
        description="Headline totals, month-by-month detail and simulated system health."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TILES.map((tile) => (
              <StatTile
                key={tile.key}
                size="lg"
                icon={tile.icon}
                tone={tile.tone}
                label={tile.label}
                value={tile.format(totals[tile.key])}
                loading={isLoading}
              />
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Card>
              <CardHeader>
                <CardTitle>Monthly detail</CardTitle>
                <CardDescription>Raw month-by-month platform numbers for the past year.</CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={monthlyColumns}
                  data={monthly}
                  loading={isLoading}
                  searchable={false}
                  pageSize={12}
                  exportFilename="platform-monthly.csv"
                  emptyState={{
                    icon: CalendarDays,
                    title: 'No monthly data',
                    description: 'Analytics have not been generated yet.',
                  }}
                />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
          >
            <Card>
              <CardHeader className="flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle>System status</CardTitle>
                  <CardDescription>Infrastructure gauges for the demo environment.</CardDescription>
                </div>
                <Badge tone="outline" className="shrink-0">
                  <Gauge className="size-3.5" aria-hidden />
                  Simulated data
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 sm:grid-cols-3">
                  {GAUGES.map((gauge) => (
                    <div key={gauge.label} className="flex flex-col items-center gap-3 rounded-card bg-surface-2/60 p-5">
                      <ProgressRing value={gauge.value} max={gauge.max} size={104} tone={gauge.tone}>
                        <span className="stat-figure text-lg font-bold text-text">{gauge.display}</span>
                      </ProgressRing>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-text">{gauge.label}</p>
                        <p className="mt-0.5 text-xs text-muted">{gauge.hint}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}

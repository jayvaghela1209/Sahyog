import { Link } from 'react-router';
import { motion } from 'framer-motion';
import {
  Activity,
  Building2,
  CalendarDays,
  ChevronRight,
  Clock,
  Flag,
  HandCoins,
  HeartHandshake,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { formatINRCompact, formatNumber } from '@/lib/format';
import { fromNow } from '@/lib/date';
import { usePlatformAnalytics } from '@/hooks/queries/useAnalytics';
import { useActivityLogs } from '@/hooks/queries/useActivityLogs';
import { useEventsList } from '@/hooks/queries/useEvents';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { Timeline } from '@/components/ui/Timeline';
import { AreaChart } from '@/components/charts/AreaChart';
import { StatTile } from '../components/StatTile';

function activityTone(action = '') {
  if (/suspended|rejected|revoked|cancelled|dismissed/.test(action)) return 'danger';
  if (/verified|accepted|resolved|active|issued/.test(action)) return 'success';
  return 'neutral';
}

function AttentionRow({ to, icon: Icon, tint, label, count }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${tint}`}>
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 text-sm font-medium text-text">{label}</span>
      <span className="stat-figure rounded-full bg-surface-3 px-2 py-0.5 text-xs font-semibold text-text">
        {formatNumber(count)}
      </span>
      <ChevronRight className="size-4 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

export default function Dashboard() {
  const analytics = usePlatformAnalytics();
  const logs = useActivityLogs();
  const events = useEventsList();

  const totals = analytics.data?.totals;
  const monthly = analytics.data?.monthly ?? [];
  const flaggedEvents = Array.isArray(events.data) ? events.data.filter((e) => e.isFlagged).length : null;
  const recent = (Array.isArray(logs.data) ? logs.data : []).slice(0, 8);

  return (
    <div>
      <PageHeader
        title="Admin dashboard"
        description="Platform health, growth trends and moderation queues at a glance."
      />

      {analytics.isError ? (
        <ErrorState onRetry={analytics.refetch} />
      ) : (
        <div className="space-y-6">
          {/* Primary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Volunteers"
              value={formatNumber(totals?.volunteers)}
              icon={Users}
              spark={monthly.map((m) => m.volunteers)}
              loading={analytics.isLoading}
            />
            <StatCard
              label="NGOs"
              value={formatNumber(totals?.ngos)}
              icon={HeartHandshake}
              loading={analytics.isLoading}
            />
            <StatCard
              label="Companies"
              value={formatNumber(totals?.companies)}
              icon={Building2}
              loading={analytics.isLoading}
            />
            <StatCard
              label="Events"
              value={formatNumber(totals?.events)}
              icon={CalendarDays}
              spark={monthly.map((m) => m.events)}
              loading={analytics.isLoading}
            />
          </div>

          {/* Secondary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile
              icon={Clock}
              label="Volunteer hours"
              value={formatNumber(totals?.hours)}
              loading={analytics.isLoading}
            />
            <StatTile
              icon={HandCoins}
              label="Donations"
              value={formatINRCompact(totals?.donations)}
              tone="accent"
              loading={analytics.isLoading}
            />
            <StatTile
              icon={Flag}
              label="Open flags"
              value={formatNumber(totals?.openFlags)}
              tone={totals?.openFlags > 0 ? 'danger' : 'neutral'}
              to={PATHS.admin.flags}
              loading={analytics.isLoading}
            />
            <StatTile
              icon={ShieldCheck}
              label="Pending verifications"
              value={formatNumber(totals?.pendingVerifications)}
              tone={totals?.pendingVerifications > 0 ? 'warning' : 'neutral'}
              to={PATHS.admin.ngos}
              loading={analytics.isLoading}
            />
          </div>

          {/* Growth chart */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <Card>
              <CardHeader>
                <CardTitle>Platform growth</CardTitle>
                <CardDescription>Active volunteers and applications over the last 12 months.</CardDescription>
              </CardHeader>
              <CardContent>
                {analytics.isLoading ? (
                  <Skeleton className="h-64 w-full" />
                ) : monthly.length === 0 ? (
                  <EmptyState compact icon={Activity} title="No trend data yet" />
                ) : (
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
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Queues + activity */}
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Needs attention</CardTitle>
                <CardDescription>Moderation queues waiting on an admin decision.</CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                {analytics.isLoading ? (
                  <SkeletonText lines={3} />
                ) : (totals?.openFlags ?? 0) === 0 &&
                  (totals?.pendingVerifications ?? 0) === 0 &&
                  (flaggedEvents ?? 0) === 0 ? (
                  <EmptyState
                    compact
                    icon={ShieldCheck}
                    title="All queues are clear"
                    description="No open flags, pending verifications or flagged events right now."
                  />
                ) : (
                  <div className="-mx-3 space-y-1">
                    <AttentionRow
                      to={PATHS.admin.moderation}
                      icon={Flag}
                      tint="bg-danger-soft text-danger"
                      label="Open content flags"
                      count={totals?.openFlags ?? 0}
                    />
                    <AttentionRow
                      to={PATHS.admin.ngos}
                      icon={ShieldCheck}
                      tint="bg-warning-soft text-warning"
                      label="Pending NGO verifications"
                      count={totals?.pendingVerifications ?? 0}
                    />
                    {flaggedEvents != null && (
                      <AttentionRow
                        to={PATHS.admin.events}
                        icon={CalendarDays}
                        tint="bg-info-soft text-info"
                        label="Flagged events"
                        count={flaggedEvents}
                      />
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent activity</CardTitle>
                <CardDescription>Latest actions recorded across the platform.</CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                {logs.isError ? (
                  <ErrorState compact onRetry={logs.refetch} />
                ) : logs.isLoading ? (
                  <SkeletonText lines={6} />
                ) : recent.length === 0 ? (
                  <EmptyState compact icon={Activity} title="No activity yet" />
                ) : (
                  <Timeline
                    items={recent.map((log) => ({
                      id: log.id,
                      title: `${log.actorName} ${log.label}`,
                      meta: fromNow(log.at),
                      tone: activityTone(log.action),
                    }))}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

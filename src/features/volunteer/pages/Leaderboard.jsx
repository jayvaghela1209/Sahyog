import { motion } from 'framer-motion';
import { Trophy, Users } from 'lucide-react';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useLeaderboard } from '@/hooks/queries/useVolunteers';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';

function PodiumCard({ row, place, isYou }) {
  const first = place === 1;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: place * 0.06 }}
      className={cn(first ? 'sm:order-2' : place === 2 ? 'sm:order-1 sm:mt-6' : 'sm:order-3 sm:mt-10')}
    >
      <Card
        elevated={first}
        className={cn(
          'flex flex-col items-center px-5 py-6 text-center',
          first && 'border-accent/40 py-8',
          isYou && 'ring-2 ring-primary'
        )}
      >
        {first ? (
          <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-accent-soft">
            <Trophy className="size-5 text-accent" aria-hidden />
          </span>
        ) : (
          <span className="mb-3 flex size-8 items-center justify-center rounded-full bg-surface-2 stat-figure text-sm font-bold text-muted">
            {place}
          </span>
        )}
        <Avatar name={row.name} seed={row.id} size={first ? 'xl' : 'lg'} />
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-text">
          <span className="truncate">{row.name}</span>
          {isYou && <Badge tone="primary">You</Badge>}
        </p>
        <p className="text-xs text-muted">{row.city}</p>
        <p className={cn('stat-figure mt-2 font-bold text-text', first ? 'text-2xl' : 'text-lg')}>
          {formatNumber(row.points)}
          <span className="ml-1 text-xs font-medium text-faint">pts</span>
        </p>
      </Card>
    </motion.div>
  );
}

export default function Leaderboard() {
  const { profileId } = useAuth();
  const { data, isLoading, isError, refetch } = useLeaderboard(20);

  const rows = data ?? [];
  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);

  const columns = [
    {
      accessorKey: 'rank',
      header: 'Rank',
      size: 70,
      cell: (info) => <span className="stat-figure font-bold text-muted">#{info.getValue()}</span>,
    },
    {
      accessorKey: 'name',
      header: 'Volunteer',
      cell: ({ row }) => {
        const isYou = row.original.id === profileId;
        return (
          <span className="flex items-center gap-2.5">
            <Avatar name={row.original.name} seed={row.original.id} size="sm" />
            <span className={cn('font-medium', isYou ? 'font-semibold text-primary' : 'text-text')}>
              {row.original.name}
            </span>
            {isYou && <Badge tone="primary">You</Badge>}
          </span>
        );
      },
    },
    { accessorKey: 'city', header: 'City', cell: (info) => <span className="text-muted">{info.getValue()}</span> },
    {
      accessorKey: 'totalHours',
      header: 'Hours',
      cell: (info) => <span className="stat-figure text-muted">{formatNumber(info.getValue())}</span>,
    },
    {
      accessorKey: 'eventsCompleted',
      header: 'Events',
      cell: (info) => <span className="stat-figure text-muted">{formatNumber(info.getValue())}</span>,
    },
    {
      accessorKey: 'points',
      header: 'Points',
      cell: (info) => <span className="stat-figure font-semibold text-text">{formatNumber(info.getValue())}</span>,
    },
    {
      id: 'badges',
      accessorFn: (row) => row.badges?.length ?? 0,
      header: 'Badges',
      cell: (info) => <span className="stat-figure text-muted">{info.getValue()}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Leaderboard"
        description="The most dedicated volunteers on Sahayog, ranked by points earned."
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <>
          {isLoading ? (
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i} className="flex flex-col items-center px-5 py-7">
                  <Skeleton className="size-14 rounded-full" />
                  <Skeleton className="mt-3 h-4 w-24" />
                  <Skeleton className="mt-2 h-3.5 w-16" />
                </Card>
              ))}
            </div>
          ) : (
            podium.length > 0 && (
              <div className="mb-8 grid items-start gap-4 sm:grid-cols-3">
                {podium.map((row, index) => (
                  <PodiumCard key={row.id} row={row} place={index + 1} isYou={row.id === profileId} />
                ))}
              </div>
            )
          )}

          <DataTable
            columns={columns}
            data={rest}
            loading={isLoading}
            searchPlaceholder="Search volunteers…"
            emptyState={{
              icon: Users,
              title: 'The leaderboard is warming up',
              description: 'Volunteers will appear here as they earn points.',
            }}
          />
        </>
      )}
    </div>
  );
}

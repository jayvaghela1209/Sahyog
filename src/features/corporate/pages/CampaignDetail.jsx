import { useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarRange, CheckCircle2, HandCoins, Inbox, MapPin, Pause, Play } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { useCampaign, useUpdateCampaign } from '@/hooks/queries/useCampaigns';
import { formatINR, formatINRCompact } from '@/lib/format';
import { dayjs, formatDate, formatDateRange } from '@/lib/date';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { DataTable } from '@/components/shared/DataTable';
import { Card } from '@/components/ui/Card';
import { StatusBadge, Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Progress';
import { Avatar } from '@/components/ui/Avatar';
import { Skeleton, SkeletonText } from '@/components/ui/Skeleton';
import { DonationDialog } from '../components/DonationDialog';

const fadeUp = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

export default function CampaignDetail() {
  const { id } = useParams();
  const campaignQ = useCampaign(id);
  const updateCampaign = useUpdateCampaign();
  const [donateOpen, setDonateOpen] = useState(false);

  const campaign = campaignQ.data;

  const daysLeft = campaign ? dayjs(campaign.endsAt).startOf('day').diff(dayjs().startOf('day'), 'day') : 0;

  const donationColumns = useMemo(
    () => [
      {
        accessorKey: 'ngoName',
        header: 'NGO',
        cell: ({ getValue }) => <span className="font-medium text-text">{getValue()}</span>,
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        cell: ({ getValue }) => <span className="stat-figure font-medium text-text">{formatINR(getValue())}</span>,
      },
      {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{formatDate(getValue())}</span>,
      },
      {
        accessorKey: 'receiptNo',
        header: 'Receipt',
        cell: ({ getValue }) => <span className="font-mono text-xs text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      },
    ],
    []
  );

  if (campaignQ.isError) {
    return (
      <div>
        <PageHeader
          title="Campaign"
          breadcrumbs={[{ label: 'Campaigns', to: PATHS.corporate.campaigns }, { label: 'Detail' }]}
        />
        <ErrorState onRetry={campaignQ.refetch} />
      </div>
    );
  }

  if (campaignQ.isLoading || !campaign) {
    return (
      <div>
        <PageHeader
          title="Campaign"
          breadcrumbs={[{ label: 'Campaigns', to: PATHS.corporate.campaigns }, { label: 'Loading…' }]}
        />
        <Card className="p-6">
          <Skeleton className="h-7 w-1/2" />
          <SkeletonText lines={2} className="mt-4" />
          <Skeleton className="mt-6 h-2.5 w-full rounded-full" />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </Card>
      </div>
    );
  }

  const statRow = [
    { label: 'Raised', value: formatINRCompact(campaign.raised) },
    { label: 'Goal', value: formatINRCompact(campaign.goalAmount) },
    { label: 'Progress', value: `${campaign.progress}%` },
    { label: 'Days left', value: daysLeft > 0 ? daysLeft : campaign.status === 'completed' ? '—' : 'Ended' },
  ];

  return (
    <div>
      <PageHeader
        title={campaign.name}
        breadcrumbs={[{ label: 'Campaigns', to: PATHS.corporate.campaigns }, { label: campaign.name }]}
        actions={
          <>
            {campaign.status === 'active' && (
              <Button
                variant="secondary"
                onClick={() => updateCampaign.mutate({ id: campaign.id, status: 'paused' })}
              >
                <Pause className="size-4" aria-hidden />
                Pause
              </Button>
            )}
            {(campaign.status === 'paused' || campaign.status === 'draft') && (
              <Button
                variant="secondary"
                onClick={() => updateCampaign.mutate({ id: campaign.id, status: 'active' })}
              >
                <Play className="size-4" aria-hidden />
                {campaign.status === 'draft' ? 'Activate' : 'Resume'}
              </Button>
            )}
            {campaign.status !== 'completed' && (
              <Button
                variant="soft"
                onClick={() => updateCampaign.mutate({ id: campaign.id, status: 'completed' })}
              >
                <CheckCircle2 className="size-4" aria-hidden />
                Mark completed
              </Button>
            )}
            <Button onClick={() => setDonateOpen(true)}>
              <HandCoins className="size-4" aria-hidden />
              Record donation
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        {/* Hero card */}
        <motion.div {...fadeUp} transition={{ duration: 0.25 }}>
          <Card elevated className="p-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={campaign.status} />
              <span className="flex items-center gap-1.5 text-[13px] text-muted">
                <CalendarRange className="size-4" aria-hidden />
                {formatDateRange(campaign.startsAt, campaign.endsAt)}
              </span>
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{campaign.description}</p>

            <div className="mt-6">
              <div className="flex items-baseline justify-between">
                <p className="text-sm">
                  <span className="stat-figure text-2xl font-bold text-text">{formatINRCompact(campaign.raised)}</span>{' '}
                  <span className="text-muted">raised of {formatINRCompact(campaign.goalAmount)}</span>
                </p>
                <span className="stat-figure text-sm font-semibold text-primary">{campaign.progress}%</span>
              </div>
              <ProgressBar
                className="mt-2"
                value={campaign.raised}
                max={campaign.goalAmount || 1}
                tone={campaign.progress >= 100 ? 'success' : 'primary'}
              />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {statRow.map((stat) => (
                <div key={stat.label} className="rounded-xl bg-surface-2 p-3.5">
                  <p className="text-xs font-medium text-muted">{stat.label}</p>
                  <p className="stat-figure mt-1 text-lg font-bold text-text">{stat.value}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Partner NGOs */}
        <motion.section {...fadeUp} transition={{ duration: 0.25, delay: 0.05 }}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Partner NGOs</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {campaign.ngos.map((ngo) => (
              <Card key={ngo.id} interactive className="flex items-center gap-3.5 p-4">
                <Avatar square name={ngo.name} seed={ngo.id} size="md" />
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-text">
                    <span className="truncate">{ngo.name}</span>
                    {ngo.verified && <BadgeCheck className="size-4 shrink-0 text-info" aria-label="Verified NGO" />}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[13px] text-muted">
                    <MapPin className="size-3.5" aria-hidden />
                    {ngo.city}
                  </p>
                </div>
                <Badge tone="outline" className="ml-auto shrink-0">
                  Partner
                </Badge>
              </Card>
            ))}
          </div>
        </motion.section>

        {/* Donations */}
        <motion.section {...fadeUp} transition={{ duration: 0.25, delay: 0.1 }}>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">Donations</h2>
          <DataTable
            columns={donationColumns}
            data={campaign.donations ?? []}
            searchPlaceholder="Search by NGO or receipt…"
            pageSize={8}
            emptyState={{
              icon: Inbox,
              title: 'No donations yet',
              description: 'Record the first donation to kick off this campaign.',
              actionLabel: 'Record donation',
              onAction: () => setDonateOpen(true),
            }}
          />
        </motion.section>
      </div>

      <DonationDialog
        open={donateOpen}
        onOpenChange={setDonateOpen}
        campaign={{ id: campaign.id, name: campaign.name }}
        ngoOptions={campaign.ngos}
        ngoPicker="select"
      />
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
  CalendarRange,
  CheckCircle2,
  Eye,
  Megaphone,
  MoreVertical,
  Pause,
  Play,
  Plus,
  Trash2,
} from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import {
  useCampaignsList,
  useCreateCampaign,
  useRemoveCampaign,
  useUpdateCampaign,
} from '@/hooks/queries/useCampaigns';
import { formatINRCompact, truncate } from '@/lib/format';
import { formatDateRange } from '@/lib/date';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/Progress';
import { AvatarGroup } from '@/components/ui/Avatar';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabsList } from '@/components/ui/Tabs';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/Dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { CampaignForm } from '../components/CampaignForm';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'draft', label: 'Draft' },
];

function CampaignCard({ campaign, index, onView, onSetStatus, onDelete }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.03 }}
      className="h-full"
    >
      <Card interactive className="flex h-full flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => onView(campaign)}
              className="block max-w-full truncate text-left font-heading text-[15px] font-bold text-text transition-colors hover:text-primary"
            >
              {campaign.name}
            </button>
            <StatusBadge status={campaign.status} className="mt-1.5" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton label={`Actions for ${campaign.name}`} size="icon-sm">
                <MoreVertical className="size-4" aria-hidden />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem icon={Eye} onSelect={() => onView(campaign)}>
                View campaign
              </DropdownMenuItem>
              {campaign.status === 'active' && (
                <DropdownMenuItem icon={Pause} onSelect={() => onSetStatus(campaign.id, 'paused')}>
                  Pause
                </DropdownMenuItem>
              )}
              {(campaign.status === 'paused' || campaign.status === 'draft') && (
                <DropdownMenuItem icon={Play} onSelect={() => onSetStatus(campaign.id, 'active')}>
                  {campaign.status === 'draft' ? 'Activate' : 'Resume'}
                </DropdownMenuItem>
              )}
              {campaign.status !== 'completed' && (
                <DropdownMenuItem icon={CheckCircle2} onSelect={() => onSetStatus(campaign.id, 'completed')}>
                  Mark completed
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem icon={Trash2} destructive onSelect={() => onDelete(campaign.id)}>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-muted">{truncate(campaign.description, 110)}</p>

        <div className="mt-4">
          <div className="flex items-baseline justify-between text-[13px]">
            <span>
              <span className="stat-figure font-semibold text-text">{formatINRCompact(campaign.raised)}</span>{' '}
              <span className="text-muted">raised</span>
            </span>
            <span className="text-faint">of {formatINRCompact(campaign.goalAmount)}</span>
          </div>
          <ProgressBar
            className="mt-1.5"
            value={campaign.raised}
            max={campaign.goalAmount || 1}
            tone={campaign.progress >= 100 ? 'success' : 'primary'}
          />
          <p className="stat-figure mt-1.5 text-xs text-muted">{campaign.progress}% funded</p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
          <AvatarGroup items={campaign.ngos} max={3} />
          <span className="flex items-center gap-1.5 text-xs text-faint">
            <CalendarRange className="size-3.5" aria-hidden />
            {formatDateRange(campaign.startsAt, campaign.endsAt)}
          </span>
        </div>
      </Card>
    </motion.div>
  );
}

export default function Campaigns() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const campaignsQ = useCampaignsList({
    companyId: profileId,
    status: status === 'all' ? undefined : status,
  });
  const createCampaign = useCreateCampaign();
  const updateCampaign = useUpdateCampaign();
  const removeCampaign = useRemoveCampaign();

  const campaigns = campaignsQ.data ?? [];

  async function handleCreate(values) {
    try {
      await createCampaign.mutateAsync({
        companyId: profileId,
        name: values.name,
        description: values.description,
        goalAmount: values.goalAmount,
        ngoIds: values.ngoIds,
        startsAt: values.startsAt,
        endsAt: values.endsAt,
        status: 'active',
      });
      setCreateOpen(false);
    } catch {
      // failure toast handled by the mutation wrapper
    }
  }

  return (
    <div>
      <PageHeader
        title="Campaigns"
        description="Pool donations behind a cause with verified NGO partners and track funding progress."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" aria-hidden />
            New campaign
          </Button>
        }
      />

      <Tabs value={status} onValueChange={setStatus}>
        <TabsList items={STATUS_TABS} variant="pill" className="mb-6" />
      </Tabs>

      {campaignsQ.isError ? (
        <ErrorState onRetry={campaignsQ.refetch} />
      ) : campaignsQ.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-2/3" />
              <Skeleton className="mt-5 h-2.5 w-full rounded-full" />
              <Skeleton className="mt-5 h-8 w-1/2" />
            </Card>
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title={status === 'all' ? 'No campaigns yet' : `No ${status} campaigns`}
          description={
            status === 'all'
              ? 'Launch your first campaign to rally donations behind a cause with NGO partners.'
              : 'Nothing here right now — switch tabs or launch a new campaign.'
          }
          actionLabel="New campaign"
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {campaigns.map((campaign, index) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              index={index}
              onView={(c) => navigate(PATHS.corporate.campaignDetail(c.id))}
              onSetStatus={(id, next) => updateCampaign.mutate({ id, status: next })}
              onDelete={(id) => removeCampaign(id)}
            />
          ))}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent size="lg">
          <DialogHeader
            title="New campaign"
            description="Set a funding goal, timeline and up to three verified NGO partners."
          />
          <CampaignForm onSubmit={handleCreate} submitting={createCampaign.isPending} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

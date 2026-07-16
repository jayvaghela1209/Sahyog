import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { CalendarDays, CircleX, ClipboardList, Eye, MapPin } from 'lucide-react';
import { formatDateRange, fromNow } from '@/lib/date';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useApplicationsList, useWithdrawApplication } from '@/hooks/queries/useApplications';
import { StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tabs, TabsList } from '@/components/ui/Tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';

const TAB_STATUSES = ['pending', 'shortlisted', 'accepted', 'completed', 'rejected'];

function ApplicationSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2.5">
          <Skeleton className="h-4.5 w-1/2" />
          <Skeleton className="h-3.5 w-1/3" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </Card>
  );
}

export default function MyApplications() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useApplicationsList({ volunteerId: profileId });
  const withdraw = useWithdrawApplication();

  const [tab, setTab] = useState('all');
  const [withdrawTarget, setWithdrawTarget] = useState(null);

  const applications = data ?? [];
  const filtered = tab === 'all' ? applications : applications.filter((row) => row.status === tab);

  const tabItems = [
    { value: 'all', label: 'All', count: applications.length },
    ...TAB_STATUSES.map((status) => ({
      value: status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
      count: applications.filter((row) => row.status === status).length,
    })),
  ];

  return (
    <div>
      <PageHeader
        title="My applications"
        description="Track every event you've applied to and where each application stands."
        actions={
          <Button asChild>
            <Link to={PATHS.volunteer.events}>Browse events</Link>
          </Button>
        }
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList items={tabItems} variant="line" className="mb-5" />

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ApplicationSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-card border border-border bg-surface">
              <EmptyState
                icon={ClipboardList}
                title={tab === 'all' ? 'No applications yet' : `No ${tab} applications`}
                description={
                  tab === 'all'
                    ? 'When you apply to an event it will show up here with its live status.'
                    : 'Applications move here as NGOs review them.'
                }
                actionLabel="Browse events"
                onAction={() => navigate(PATHS.volunteer.events)}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((application, index) => {
                const event = application.event;
                const withdrawable = ['pending', 'shortlisted'].includes(application.status);
                return (
                  <motion.div
                    key={application.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.24) }}
                  >
                    <Card interactive className="p-5">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <Link
                            to={PATHS.volunteer.eventDetail(application.eventId)}
                            className="text-[15px] font-semibold text-text transition-colors hover:text-primary"
                          >
                            {event?.title ?? 'Event unavailable'}
                          </Link>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                            <span className="truncate">{event?.ngoName}</span>
                            <span className="flex items-center gap-1.5">
                              <CalendarDays className="size-3.5 text-faint" aria-hidden />
                              {formatDateRange(event?.startsAt, event?.endsAt)}
                            </span>
                            {event && (
                              <span className="flex items-center gap-1.5">
                                <MapPin className="size-3.5 text-faint" aria-hidden />
                                {event.mode === 'remote' ? 'Remote' : event.city}
                              </span>
                            )}
                          </div>
                          {application.motivation && (
                            <p className="mt-2.5 line-clamp-2 max-w-2xl text-[13px] italic leading-relaxed text-faint">
                              “{application.motivation}”
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-3">
                          <StatusBadge status={application.status} />
                          <span className="text-xs text-faint">Applied {fromNow(application.appliedAt)}</span>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                        <Button variant="secondary" size="sm" asChild>
                          <Link to={PATHS.volunteer.eventDetail(application.eventId)}>
                            <Eye className="size-4" aria-hidden />
                            View event
                          </Link>
                        </Button>
                        {withdrawable && (
                          <Button variant="danger-soft" size="sm" onClick={() => setWithdrawTarget(application)}>
                            <CircleX className="size-4" aria-hidden />
                            Withdraw
                          </Button>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </Tabs>
      )}

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        onOpenChange={(open) => !open && setWithdrawTarget(null)}
        title="Withdraw application?"
        description={`You'll lose your place in the queue for “${withdrawTarget?.event?.title}”. This cannot be undone.`}
        confirmLabel="Withdraw"
        onConfirm={() => withdraw.mutateAsync(withdrawTarget?.id)}
      />
    </div>
  );
}

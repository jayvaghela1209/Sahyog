import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { ClipboardList, Info, Lock, PencilLine, Plus, Send, Trash2 } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { formatDateRange } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import { useEventsList, useRemoveEvent, useSetEventStatus } from '@/hooks/queries/useEvents';
import { StatusBadge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

export default function Requirements() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useEventsList({ ngoId: profileId });
  const setEventStatus = useSetEventStatus();
  const removeEvent = useRemoveEvent();

  const rows = useMemo(
    () =>
      (data ?? [])
        .filter((event) => ['draft', 'open'].includes(event.status))
        .sort((a, b) => (a.status === b.status ? (a.startsAt > b.startsAt ? 1 : -1) : a.status === 'draft' ? -1 : 1)),
    [data]
  );

  return (
    <div>
      <PageHeader
        title="Requirements"
        description="Manage the volunteering needs you have drafted or published."
        actions={
          <Button asChild>
            <Link to={PATHS.ngo.postRequirement}>
              <Plus className="size-4" aria-hidden />
              Post requirement
            </Link>
          </Button>
        }
      />

      <Card className="mb-6">
        <CardContent className="flex items-start gap-4 p-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info-soft">
            <Info className="size-5 text-info" aria-hidden />
          </span>
          <p className="text-[13px] leading-relaxed text-muted">
            <span className="font-semibold text-text">Drafts</span> are visible only to your team — polish them at
            your own pace. <span className="font-semibold text-text">Published</span> requirements appear in volunteer
            search right away and start accepting applications immediately.
          </p>
        </CardContent>
      </Card>

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-card" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={ClipboardList}
            title="No open requirements"
            description="Everything is either completed or you haven't posted yet. Create a requirement to attract volunteers."
            actionLabel="Post requirement"
            onAction={() => navigate(PATHS.ngo.postRequirement)}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: Math.min(index * 0.04, 0.3) }}
            >
              <Card interactive>
                <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={PATHS.ngo.eventDetail(event.id)}
                        className="truncate text-[15px] font-semibold text-text transition-colors hover:text-primary"
                      >
                        {event.title}
                      </Link>
                      <StatusBadge status={event.status} />
                    </div>
                    <p className="mt-1 truncate text-[13px] text-muted">
                      {event.category} · {formatDateRange(event.startsAt, event.endsAt)} · {event.city}
                    </p>
                  </div>

                  <div className="w-36 shrink-0">
                    <p className="stat-figure mb-1 text-xs text-muted">
                      <span className="font-semibold text-text">{event.acceptedCount}</span>/{event.capacity} filled
                    </p>
                    <ProgressBar size="sm" value={event.acceptedCount} max={event.capacity} />
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {event.status === 'draft' && (
                      <Button
                        size="sm"
                        variant="soft"
                        disabled={setEventStatus.isPending}
                        onClick={() => setEventStatus.mutate({ id: event.id, status: 'open' })}
                      >
                        <Send className="size-4" aria-hidden />
                        Publish
                      </Button>
                    )}
                    {event.status === 'open' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={setEventStatus.isPending}
                        onClick={() => setEventStatus.mutate({ id: event.id, status: 'closed' })}
                      >
                        <Lock className="size-4" aria-hidden />
                        Close
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" asChild>
                      <Link to={PATHS.ngo.eventDetail(event.id)}>
                        <PencilLine className="size-4" aria-hidden />
                        Edit
                      </Link>
                    </Button>
                    <IconButton
                      label={`Delete ${event.title}`}
                      size="icon-sm"
                      className="text-muted hover:bg-danger-soft hover:text-danger"
                      onClick={() => removeEvent(event.id)}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </IconButton>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Ban, CalendarDays, Eye, Flag, Trash2 } from 'lucide-react';
import { formatNumber, titleCase } from '@/lib/format';
import { formatDate, formatDateRange } from '@/lib/date';
import { useEventsList, useRemoveEvent, useSetEventStatus } from '@/hooks/queries/useEvents';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Dialog, DialogBody, DialogContent, DialogHeader } from '@/components/ui/Dialog';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Tooltip } from '@/components/ui/Tooltip';
import { RowActions } from '../components/RowActions';
import { DetailList } from '../components/DetailList';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'open', label: 'Open' },
  { value: 'closed', label: 'Closed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Events() {
  const [status, setStatus] = useState('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [previewEvent, setPreviewEvent] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(null);

  const { data, isLoading, isError, refetch } = useEventsList({ status });
  const setEventStatus = useSetEventStatus();
  const removeEvent = useRemoveEvent();

  const rows = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    return flaggedOnly ? list.filter((event) => event.isFlagged) : list;
  }, [data, flaggedOnly]);

  const columns = useMemo(
    () => [
      {
        id: 'event',
        header: 'Event',
        accessorFn: (row) => `${row.title} ${row.ngoName}`,
        cell: ({ row }) => (
          <div className="min-w-0 max-w-64">
            <p className="truncate text-sm font-medium text-text">{row.original.title}</p>
            <p className="truncate text-xs text-muted">{row.original.ngoName}</p>
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ getValue }) => <Badge tone="outline">{getValue()}</Badge>,
      },
      {
        accessorKey: 'startsAt',
        header: 'Starts',
        cell: ({ getValue }) => <span className="whitespace-nowrap text-muted">{formatDate(getValue())}</span>,
      },
      {
        accessorKey: 'city',
        header: 'City',
        cell: ({ getValue }) => <span className="text-muted">{getValue()}</span>,
      },
      {
        accessorKey: 'applicantsCount',
        header: 'Applicants',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      },
      {
        id: 'flagged',
        header: '',
        meta: { headerLabel: 'Flagged' },
        size: 40,
        enableSorting: false,
        accessorFn: (row) => (row.isFlagged ? 'flagged' : ''),
        cell: ({ row }) =>
          row.original.isFlagged ? (
            <Tooltip content="This event has been flagged">
              <span className="inline-flex" aria-label="Flagged event">
                <Flag className="size-4 text-danger" aria-hidden />
              </span>
            </Tooltip>
          ) : null,
      },
      {
        id: '_actions',
        size: 48,
        enableSorting: false,
        enableHiding: false,
        header: '',
        meta: { headerLabel: 'Actions' },
        cell: ({ row }) => (
          <RowActions
            label={`Actions for ${row.original.title}`}
            items={[
              { label: 'Preview', icon: Eye, onSelect: () => setPreviewEvent(row.original) },
              {
                label: 'Cancel event',
                icon: Ban,
                hidden: ['cancelled', 'completed'].includes(row.original.status),
                onSelect: () => setConfirmCancel(row.original),
              },
              {
                label: 'Remove',
                icon: Trash2,
                destructive: true,
                separatorBefore: true,
                onSelect: () => removeEvent(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [removeEvent]
  );

  return (
    <div>
      <PageHeader
        title="Events"
        description="Every event on the platform — audit, cancel or remove problem listings."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          loading={isLoading}
          searchPlaceholder="Search events, NGOs or cities…"
          exportFilename="events.csv"
          toolbar={
            <>
              <Select
                size="sm"
                className="w-40"
                aria-label="Filter by status"
                options={STATUS_OPTIONS}
                value={status}
                onValueChange={setStatus}
              />
              <div className="flex items-center gap-2.5 rounded-input border border-border bg-surface px-3 py-1.5 shadow-xs">
                <label htmlFor="flagged-only" className="cursor-pointer text-[13px] font-medium text-muted">
                  Flagged only
                </label>
                <Switch id="flagged-only" checked={flaggedOnly} onCheckedChange={setFlaggedOnly} />
              </div>
            </>
          }
          emptyState={{
            icon: flaggedOnly ? Flag : CalendarDays,
            title: flaggedOnly ? 'No flagged events' : 'No events found',
            description: flaggedOnly
              ? 'Nothing in the flagged queue — nice and clean.'
              : 'Try a different status filter.',
          }}
        />
      )}

      {/* Preview dialog */}
      <Dialog open={Boolean(previewEvent)} onOpenChange={(open) => !open && setPreviewEvent(null)}>
        <DialogContent size="lg">
          <DialogHeader title={previewEvent?.title} description={previewEvent?.ngoName}>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={previewEvent?.status} />
              {previewEvent?.isFlagged && (
                <Badge tone="danger">
                  <Flag className="size-3" aria-hidden />
                  Flagged
                </Badge>
              )}
            </div>
          </DialogHeader>
          <DialogBody className="pb-6">
            <DetailList
              items={[
                { label: 'Description', value: previewEvent?.description },
                { label: 'Category', value: previewEvent?.category },
                { label: 'Cause', value: previewEvent?.cause },
                {
                  label: 'Schedule',
                  value:
                    previewEvent?.startsAt && formatDateRange(previewEvent.startsAt, previewEvent.endsAt),
                },
                {
                  label: 'Location',
                  value:
                    previewEvent &&
                    (previewEvent.mode === 'remote' ? 'Remote' : `${previewEvent.venue}, ${previewEvent.city}`),
                },
                { label: 'Mode', value: previewEvent?.mode && titleCase(previewEvent.mode) },
                {
                  label: 'Capacity',
                  value: previewEvent && (
                    <span className="stat-figure">
                      {formatNumber(previewEvent.acceptedCount)} accepted / {formatNumber(previewEvent.capacity)} spots
                    </span>
                  ),
                },
                {
                  label: 'Applicants',
                  value: <span className="stat-figure">{formatNumber(previewEvent?.applicantsCount)}</span>,
                },
                {
                  label: 'Hours awarded',
                  value: <span className="stat-figure">{formatNumber(previewEvent?.hoursAwarded)}</span>,
                },
                {
                  label: 'Skills needed',
                  value: (previewEvent?.skillsNeeded ?? []).length > 0 && (
                    <span className="flex flex-wrap gap-1.5">
                      {previewEvent.skillsNeeded.map((skill) => (
                        <Badge key={skill} tone="outline">
                          {skill}
                        </Badge>
                      ))}
                    </span>
                  ),
                },
              ]}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmCancel)}
        onOpenChange={(open) => !open && setConfirmCancel(null)}
        title={`Cancel “${confirmCancel?.title}”?`}
        description="Applicants will see the event as cancelled. This cannot be undone from this screen."
        confirmLabel="Cancel event"
        cancelLabel="Keep event"
        onConfirm={() => setEventStatus.mutateAsync({ id: confirmCancel.id, status: 'cancelled' })}
      />
    </div>
  );
}

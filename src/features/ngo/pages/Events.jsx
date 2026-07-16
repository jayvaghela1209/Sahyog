import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Ban, CalendarDays, Eye, Lock, MoreHorizontal, Plus, Send, Trash2 } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { formatDateRange } from '@/lib/date';
import { titleCase } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useEventsList, useRemoveEvent, useSetEventStatus } from '@/hooks/queries/useEvents';
import { StatusBadge } from '@/components/ui/Badge';
import { Button, IconButton } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { ProgressBar } from '@/components/ui/Progress';
import { Select } from '@/components/ui/Select';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageHeader } from '@/components/shared/PageHeader';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  ...['draft', 'open', 'closed', 'completed', 'cancelled'].map((s) => ({ value: s, label: titleCase(s) })),
];

function EventRowActions({ event, onView, onSetStatus, onDelete }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={`Actions for ${event.title}`} size="icon-sm">
          <MoreHorizontal className="size-4" aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem icon={Eye} onSelect={() => onView(event.id)}>
          View details
        </DropdownMenuItem>
        {event.status === 'draft' && (
          <DropdownMenuItem icon={Send} onSelect={() => onSetStatus(event.id, 'open')}>
            Publish
          </DropdownMenuItem>
        )}
        {event.status === 'open' && (
          <DropdownMenuItem icon={Lock} onSelect={() => onSetStatus(event.id, 'closed')}>
            Close applications
          </DropdownMenuItem>
        )}
        {['open', 'closed'].includes(event.status) && (
          <DropdownMenuItem icon={Ban} onSelect={() => onSetStatus(event.id, 'cancelled')}>
            Cancel event
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={Trash2} destructive onSelect={() => onDelete(event.id)}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function Events() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState('all');
  const { data, isLoading, isError, refetch } = useEventsList({ ngoId: profileId, status });
  const setEventStatus = useSetEventStatus();
  const removeEvent = useRemoveEvent();

  const setStatusMutate = setEventStatus.mutate;
  const columns = useMemo(
    () => [
      {
        accessorKey: 'title',
        header: 'Event',
        cell: ({ row }) => (
          <Link
            to={PATHS.ngo.eventDetail(row.original.id)}
            className="block max-w-64 truncate font-medium text-text transition-colors hover:text-primary"
            title={row.original.title}
          >
            {row.original.title}
          </Link>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => <span className="whitespace-nowrap text-muted">{row.original.category}</span>,
      },
      {
        accessorKey: 'startsAt',
        header: 'Date',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-muted">
            {formatDateRange(row.original.startsAt, row.original.endsAt)}
          </span>
        ),
      },
      { accessorKey: 'city', header: 'City' },
      {
        accessorKey: 'acceptedCount',
        header: 'Filled',
        cell: ({ row }) => (
          <div className="w-24">
            <p className="stat-figure mb-1 text-xs text-muted">
              <span className="font-semibold text-text">{row.original.acceptedCount}</span>/{row.original.capacity}
            </p>
            <ProgressBar size="sm" value={row.original.acceptedCount} max={row.original.capacity} />
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: '_actions',
        enableSorting: false,
        enableHiding: false,
        size: 48,
        header: '',
        meta: { headerLabel: 'Actions' },
        cell: ({ row }) => (
          <EventRowActions
            event={row.original}
            onView={(id) => navigate(PATHS.ngo.eventDetail(id))}
            onSetStatus={(id, next) => setStatusMutate({ id, status: next })}
            onDelete={removeEvent}
          />
        ),
      },
    ],
    [navigate, setStatusMutate, removeEvent]
  );

  return (
    <div>
      <PageHeader
        title="Events"
        description="Every drive, camp and workshop your organisation runs."
        actions={
          <Button asChild>
            <Link to={PATHS.ngo.postRequirement}>
              <Plus className="size-4" aria-hidden />
              Post requirement
            </Link>
          </Button>
        }
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={data ?? []}
          loading={isLoading}
          searchPlaceholder="Search events…"
          exportFilename="events.csv"
          toolbar={
            <Select
              size="sm"
              className="w-40"
              value={status}
              onValueChange={setStatus}
              options={STATUS_OPTIONS}
            />
          }
          emptyState={{
            icon: CalendarDays,
            title: status === 'all' ? 'No events yet' : `No ${status} events`,
            description:
              status === 'all'
                ? 'Post your first requirement to start receiving volunteer applications.'
                : 'Try a different status filter, or post a new requirement.',
            actionLabel: 'Post requirement',
            onAction: () => navigate(PATHS.ngo.postRequirement),
          }}
        />
      )}
    </div>
  );
}

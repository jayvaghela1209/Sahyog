import { useMemo } from 'react';
import { Check, MoreHorizontal, Star, Users, X } from 'lucide-react';
import { fromNow } from '@/lib/date';
import { formatHours } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import { useBulkDecide, useDecideApplication } from '@/hooks/queries/useApplications';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { DataTable } from '@/components/shared/DataTable';

function ApplicationRowActions({ application, onDecide }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={`Actions for ${application.volunteerName}`} size="icon-sm">
          <MoreHorizontal className="size-4" aria-hidden />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Decide</DropdownMenuLabel>
        {application.status !== 'accepted' && (
          <DropdownMenuItem icon={Check} onSelect={() => onDecide(application.id, 'accepted')}>
            Accept
          </DropdownMenuItem>
        )}
        {application.status !== 'shortlisted' && (
          <DropdownMenuItem icon={Star} onSelect={() => onDecide(application.id, 'shortlisted')}>
            Shortlist
          </DropdownMenuItem>
        )}
        {application.status !== 'rejected' && (
          <DropdownMenuItem icon={X} destructive onSelect={() => onDecide(application.id, 'rejected')}>
            Reject
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Shared applications pipeline table — used by the event detail "Applicants"
 * tab and the global Applicants page (which adds the event column).
 * Handles selection, bulk decisions and per-row decide actions.
 */
export function ApplicationsTable({
  data = [],
  loading = false,
  showEventColumn = false,
  toolbar,
  exportFilename,
  emptyState,
  searchPlaceholder = 'Search volunteers…',
}) {
  const { profileId } = useAuth();
  const decide = useDecideApplication();
  const bulkDecide = useBulkDecide();

  const decideMutate = decide.mutate;
  const columns = useMemo(() => {
    const cols = [
      {
        accessorKey: 'volunteerName',
        header: 'Volunteer',
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.volunteerName} seed={row.original.volunteerId} size="sm" />
            <div className="min-w-0">
              <p className="truncate font-medium text-text">{row.original.volunteerName}</p>
              <p className="truncate text-xs text-muted">{row.original.volunteerCity}</p>
            </div>
          </div>
        ),
      },
    ];
    if (showEventColumn) {
      cols.push({
        id: 'event',
        accessorFn: (row) => row.event?.title ?? '—',
        header: 'Event',
        cell: ({ row }) => (
          <span className="block max-w-48 truncate text-muted" title={row.original.event?.title}>
            {row.original.event?.title ?? '—'}
          </span>
        ),
      });
    }
    cols.push(
      {
        id: 'skills',
        accessorFn: (row) => (row.volunteerSkills ?? []).join(', '),
        header: 'Skills',
        enableSorting: false,
        cell: ({ row }) => {
          const skills = row.original.volunteerSkills ?? [];
          if (!skills.length) return <span className="text-faint">—</span>;
          return (
            <span className="flex items-center gap-1.5">
              {skills.slice(0, 2).map((skill) => (
                <Badge key={skill} tone="outline">
                  {skill}
                </Badge>
              ))}
              {skills.length > 2 && <span className="text-xs text-faint">+{skills.length - 2}</span>}
            </span>
          );
        },
      },
      {
        accessorKey: 'volunteerHours',
        header: 'Hours',
        cell: ({ row }) => (
          <span className="stat-figure whitespace-nowrap text-muted">{formatHours(row.original.volunteerHours)}</span>
        ),
      },
      {
        accessorKey: 'appliedAt',
        header: 'Applied',
        cell: ({ row }) => <span className="whitespace-nowrap text-muted">{fromNow(row.original.appliedAt)}</span>,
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
          <ApplicationRowActions
            application={row.original}
            onDecide={(id, status) => decideMutate({ id, status, decidedBy: profileId })}
          />
        ),
      }
    );
    return cols;
  }, [showEventColumn, decideMutate, profileId]);

  const bulkActions = useMemo(
    () => [
      {
        label: 'Shortlist',
        icon: Star,
        onClick: (rows) =>
          bulkDecide.mutateAsync({ ids: rows.map((r) => r.id), status: 'shortlisted', decidedBy: profileId }),
      },
      {
        label: 'Accept',
        icon: Check,
        onClick: (rows) =>
          bulkDecide.mutateAsync({ ids: rows.map((r) => r.id), status: 'accepted', decidedBy: profileId }),
      },
      {
        label: 'Reject',
        icon: X,
        destructive: true,
        onClick: (rows) =>
          bulkDecide.mutateAsync({ ids: rows.map((r) => r.id), status: 'rejected', decidedBy: profileId }),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profileId]
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      loading={loading}
      enableSelection
      bulkActions={bulkActions}
      toolbar={toolbar}
      exportFilename={exportFilename}
      searchPlaceholder={searchPlaceholder}
      emptyState={{
        icon: Users,
        title: 'No applications',
        description: 'Applications will appear here as volunteers apply to your events.',
        ...emptyState,
      }}
    />
  );
}

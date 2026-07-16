import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  Eye,
  FileText,
  Globe,
  ShieldCheck,
  ShieldQuestion,
  ShieldX,
  Trash2,
} from 'lucide-react';
import { formatNumber } from '@/lib/format';
import { formatDate } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import { useNgosList, useRemoveNgo, useReviewVerification } from '@/hooks/queries/useNgos';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable } from '@/components/shared/DataTable';
import { ErrorState } from '@/components/shared/ErrorState';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/Dialog';
import { Label } from '@/components/ui/Label';
import { Rating } from '@/components/ui/Rating';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { StatTile } from '../components/StatTile';
import { RowActions } from '../components/RowActions';
import { DetailList } from '../components/DetailList';

const VERIFICATION_OPTIONS = [
  { value: 'all', label: 'All verification' },
  { value: 'verified', label: 'Verified' },
  { value: 'pending', label: 'Pending' },
  { value: 'unverified', label: 'Unverified' },
  { value: 'rejected', label: 'Rejected' },
];

const STAT_TILES = [
  { status: 'verified', label: 'Verified', icon: ShieldCheck, tone: 'success' },
  { status: 'pending', label: 'Pending review', icon: ShieldQuestion, tone: 'warning' },
  { status: 'unverified', label: 'Unverified', icon: Building2, tone: 'neutral' },
  { status: 'rejected', label: 'Rejected', icon: ShieldX, tone: 'danger' },
];

export default function Ngos() {
  const { user } = useAuth();
  const [verificationStatus, setVerificationStatus] = useState('all');
  const [reviewNgo, setReviewNgo] = useState(null);
  const [viewNgo, setViewNgo] = useState(null);
  const [note, setNote] = useState('');
  const [deciding, setDeciding] = useState(null);

  const { data, isLoading, isError, refetch } = useNgosList({ verificationStatus });
  const allNgos = useNgosList({});
  const reviewVerification = useReviewVerification();
  const removeNgo = useRemoveNgo();

  const rows = Array.isArray(data) ? data : [];
  const counts = useMemo(() => {
    const list = Array.isArray(allNgos.data) ? allNgos.data : [];
    return list.reduce((acc, ngo) => {
      const s = ngo.verification?.status ?? 'unverified';
      acc[s] = (acc[s] ?? 0) + 1;
      return acc;
    }, {});
  }, [allNgos.data]);

  async function decide(status) {
    try {
      setDeciding(status);
      await reviewVerification.mutateAsync({
        id: reviewNgo.id,
        status,
        note: note.trim() || null,
        adminUserId: user.id,
      });
      setReviewNgo(null);
      setNote('');
    } finally {
      setDeciding(null);
    }
  }

  const columns = useMemo(
    () => [
      {
        id: 'ngo',
        header: 'Organisation',
        accessorFn: (row) => `${row.name} ${row.city}`,
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} seed={row.original.id} size="sm" square />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">{row.original.name}</p>
              <p className="truncate text-xs text-muted">{row.original.city}</p>
            </div>
          </div>
        ),
      },
      {
        id: 'causes',
        header: 'Causes',
        enableSorting: false,
        accessorFn: (row) => (row.causes ?? []).join(', '),
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            {(row.original.causes ?? []).slice(0, 2).map((cause) => (
              <Badge key={cause} tone="outline">
                {cause}
              </Badge>
            ))}
            {(row.original.causes ?? []).length > 2 && (
              <span className="text-xs text-faint">+{row.original.causes.length - 2}</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'rating',
        header: 'Rating',
        cell: ({ getValue }) => <Rating value={getValue() ?? 0} size="sm" showValue />,
      },
      {
        accessorKey: 'volunteersCount',
        header: 'Volunteers',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: 'eventsHosted',
        header: 'Events',
        cell: ({ getValue }) => <span className="stat-figure">{formatNumber(getValue())}</span>,
      },
      {
        id: 'verification',
        header: 'Verification',
        accessorFn: (row) => row.verification?.status ?? 'unverified',
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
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
            label={`Actions for ${row.original.name}`}
            items={[
              {
                label: 'Review verification',
                icon: BadgeCheck,
                hidden: row.original.verification?.status !== 'pending',
                onSelect: () => {
                  setNote('');
                  setReviewNgo(row.original);
                },
              },
              { label: 'View profile', icon: Eye, onSelect: () => setViewNgo(row.original) },
              {
                label: 'Remove',
                icon: Trash2,
                destructive: true,
                separatorBefore: true,
                onSelect: () => removeNgo(row.original.id),
              },
            ]}
          />
        ),
      },
    ],
    [removeNgo]
  );

  return (
    <div>
      <PageHeader
        title="NGOs"
        description="Verify, inspect and manage every organisation on the platform."
      />

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STAT_TILES.map((tile) => (
              <StatTile
                key={tile.status}
                icon={tile.icon}
                tone={tile.tone}
                label={tile.label}
                value={formatNumber(counts[tile.status] ?? 0)}
                loading={allNgos.isLoading}
              />
            ))}
          </div>

          <DataTable
            columns={columns}
            data={rows}
            loading={isLoading}
            searchPlaceholder="Search NGOs or cities…"
            exportFilename="ngos.csv"
            toolbar={
              <Select
                size="sm"
                className="w-44"
                aria-label="Filter by verification status"
                options={VERIFICATION_OPTIONS}
                value={verificationStatus}
                onValueChange={setVerificationStatus}
              />
            }
            emptyState={{
              icon: Building2,
              title: 'No NGOs found',
              description: 'Try a different verification filter.',
            }}
          />
        </div>
      )}

      {/* Verification review dialog */}
      <Dialog open={Boolean(reviewNgo)} onOpenChange={(open) => !open && setReviewNgo(null)}>
        <DialogContent size="md">
          <DialogHeader
            title={`Verify ${reviewNgo?.name}`}
            description={
              reviewNgo?.verification?.submittedAt
                ? `Documents submitted ${formatDate(reviewNgo.verification.submittedAt)}`
                : 'Review the submitted documents.'
            }
          />
          <DialogBody className="space-y-5 pb-5">
            <div>
              <p className="mb-2 text-[13px] font-medium text-muted">Submitted documents</p>
              {(reviewNgo?.verification?.docs ?? []).length === 0 ? (
                <p className="text-sm text-faint">No documents attached.</p>
              ) : (
                <ul className="space-y-1.5">
                  {reviewNgo?.verification?.docs?.map((doc) => (
                    <li
                      key={doc}
                      className="flex items-center gap-2.5 rounded-xl border border-border bg-surface-2/60 px-3 py-2.5 text-sm text-text"
                    >
                      <FileText className="size-4 shrink-0 text-primary" aria-hidden />
                      <span className="truncate">{doc}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <Label htmlFor="verification-note">Decision note</Label>
              <Textarea
                id="verification-note"
                className="mt-1.5"
                rows={3}
                maxLength={280}
                showCount
                placeholder="Shared with the NGO along with your decision (optional)…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          </DialogBody>
          <DialogFooter>
            <Button
              variant="danger-soft"
              size="sm"
              loading={deciding === 'rejected'}
              disabled={deciding === 'verified'}
              onClick={() => decide('rejected')}
            >
              <ShieldX className="size-4" aria-hidden />
              Reject
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={deciding === 'verified'}
              disabled={deciding === 'rejected'}
              onClick={() => decide('verified')}
            >
              <ShieldCheck className="size-4" aria-hidden />
              Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Profile dialog */}
      <Dialog open={Boolean(viewNgo)} onOpenChange={(open) => !open && setViewNgo(null)}>
        <DialogContent size="lg">
          <DialogHeader title={viewNgo?.name} description={viewNgo?.city}>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={viewNgo?.verification?.status ?? 'unverified'} />
              <Rating value={viewNgo?.rating ?? 0} size="sm" showValue />
            </div>
          </DialogHeader>
          <DialogBody className="pb-6">
            <DetailList
              items={[
                { label: 'About', value: viewNgo?.about },
                { label: 'Contact', value: viewNgo?.contactName },
                {
                  label: 'Website',
                  value: viewNgo?.website && (
                    <a
                      href={viewNgo.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-primary underline-offset-4 hover:underline"
                    >
                      <Globe className="size-3.5" aria-hidden />
                      {viewNgo.website}
                    </a>
                  ),
                },
                {
                  label: 'Registration no.',
                  value: viewNgo?.registrationNo && <span className="stat-figure">{viewNgo.registrationNo}</span>,
                },
                { label: 'Founded', value: viewNgo?.foundedYear },
                { label: 'Address', value: viewNgo?.address },
                {
                  label: 'Causes',
                  value: (viewNgo?.causes ?? []).length > 0 && (
                    <span className="flex flex-wrap gap-1.5">
                      {viewNgo.causes.map((cause) => (
                        <Badge key={cause} tone="outline">
                          {cause}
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
    </div>
  );
}

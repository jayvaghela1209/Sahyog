import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, CalendarDays, Eye, HandCoins, MapPin, SearchX, Users } from 'lucide-react';
import { CAUSES } from '@/constants/enums';
import { CITIES } from '@/data/pools';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { useNgosList } from '@/hooks/queries/useNgos';
import { useCampaignsList } from '@/hooks/queries/useCampaigns';
import { formatNumber } from '@/lib/format';
import { PageHeader } from '@/components/shared/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { SearchInput } from '@/components/shared/SearchInput';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Avatar } from '@/components/ui/Avatar';
import { Rating } from '@/components/ui/Rating';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/Dialog';
import { DonationDialog } from '../components/DonationDialog';

const PAGE_SIZE = 12;

function NgoCard({ ngo, index, onDonate, onView }) {
  const verified = ngo.verification?.status === 'verified';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.03 }}
      className="h-full"
    >
      <Card interactive className="flex h-full flex-col p-5">
        <div className="flex items-start gap-3.5">
          <Avatar square name={ngo.name} seed={ngo.id} size="lg" />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-heading text-[15px] font-bold text-text">
              <span className="truncate">{ngo.name}</span>
              {verified && <BadgeCheck className="size-4 shrink-0 text-info" aria-label="Verified NGO" />}
            </p>
            <Rating value={ngo.rating ?? 0} showValue className="mt-1" />
            <p className="mt-1 flex items-center gap-1 text-[13px] text-muted">
              <MapPin className="size-3.5 shrink-0" aria-hidden />
              {ngo.city}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {ngo.causes.slice(0, 2).map((cause) => (
            <Badge key={cause} tone="primary">
              {cause}
            </Badge>
          ))}
          {ngo.causes.length > 2 && <Badge tone="outline">+{ngo.causes.length - 2}</Badge>}
        </div>

        <div className="mt-3.5 flex items-center gap-4 text-[13px] text-muted">
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" aria-hidden />
            <span className="stat-figure font-medium text-text">{formatNumber(ngo.volunteersCount)}</span> volunteers
          </span>
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-3.5" aria-hidden />
            <span className="stat-figure font-medium text-text">{formatNumber(ngo.eventsHosted)}</span> events
          </span>
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <Button size="sm" className="flex-1" onClick={() => onDonate(ngo)}>
            <HandCoins className="size-4" aria-hidden />
            Record donation
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onView(ngo)}>
            <Eye className="size-4" aria-hidden />
            View profile
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}

function NgoProfileDialog({ ngo, open, onOpenChange, onDonate }) {
  if (!ngo) return null;
  const verified = ngo.verification?.status === 'verified';
  const stats = [
    { label: 'Volunteers', value: formatNumber(ngo.volunteersCount) },
    { label: 'Events hosted', value: formatNumber(ngo.eventsHosted) },
    { label: 'Founded', value: ngo.foundedYear ?? '—' },
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader title={ngo.name} description={`${ngo.city} · ${ngo.causes.join(', ')}`} />
        <DialogBody className="space-y-5 pb-6">
          <div className="flex flex-wrap items-center gap-3">
            <Avatar square name={ngo.name} seed={ngo.id} size="lg" />
            <div>
              <div className="flex items-center gap-2">
                {verified ? (
                  <Badge tone="info">
                    <BadgeCheck className="size-3.5" aria-hidden />
                    Verified
                  </Badge>
                ) : (
                  <Badge tone="outline">Unverified</Badge>
                )}
                <Rating value={ngo.rating ?? 0} showValue />
                <span className="text-[13px] text-faint">({formatNumber(ngo.reviewCount)} reviews)</span>
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-[13px] text-muted">
                <MapPin className="size-3.5" aria-hidden />
                {ngo.address ?? ngo.city}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl bg-surface-2 p-3.5 text-center">
                <p className="stat-figure text-lg font-bold text-text">{stat.value}</p>
                <p className="text-xs text-muted">{stat.label}</p>
              </div>
            ))}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-text">About</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{ngo.about}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ngo.causes.map((cause) => (
              <Badge key={cause} tone="primary">
                {cause}
              </Badge>
            ))}
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Close</Button>
          </DialogClose>
          <Button
            onClick={() => {
              onOpenChange(false);
              onDonate(ngo);
            }}
          >
            <HandCoins className="size-4" aria-hidden />
            Record donation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BrowseNgos() {
  const { profileId } = useAuth();
  const [search, setSearch] = useState('');
  const [cause, setCause] = useState('all');
  const [city, setCity] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [page, setPage] = useState(1);
  const [donationNgo, setDonationNgo] = useState(null);
  const [profileNgo, setProfileNgo] = useState(null);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, cause, city, verifiedOnly]);

  const ngosQ = useNgosList({
    search: debouncedSearch || undefined,
    cause: cause === 'all' ? undefined : cause,
    city: city === 'all' ? undefined : city,
    verified: verifiedOnly || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  const campaignsQ = useCampaignsList({ companyId: profileId, status: 'active' });

  const ngos = ngosQ.data?.rows ?? [];
  const campaignOptions = campaignsQ.data ?? [];

  function clearFilters() {
    setSearch('');
    setCause('all');
    setCity('all');
    setVerifiedOnly(false);
  }

  return (
    <div>
      <PageHeader
        title="Partner NGOs"
        description="Discover verified organisations, review their track record and fund their programmes."
      />

      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by name or city…"
          className="w-full sm:w-72"
        />
        <Select
          aria-label="Filter by cause"
          value={cause}
          onValueChange={setCause}
          options={[{ value: 'all', label: 'All causes' }, ...CAUSES.map((c) => ({ value: c, label: c }))]}
          className="w-full sm:w-48"
        />
        <Select
          aria-label="Filter by city"
          value={city}
          onValueChange={setCity}
          options={[{ value: 'all', label: 'All cities' }, ...CITIES.map((c) => ({ value: c, label: c }))]}
          className="w-full sm:w-44"
        />
        <div className="flex items-center gap-2.5 sm:ml-auto">
          <Switch
            id="verified-only"
            checked={verifiedOnly}
            onCheckedChange={setVerifiedOnly}
            aria-label="Show verified NGOs only"
          />
          <label htmlFor="verified-only" className="cursor-pointer text-sm font-medium text-text">
            Verified only
          </label>
        </div>
      </div>

      {ngosQ.isError ? (
        <ErrorState onRetry={ngosQ.refetch} />
      ) : ngosQ.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="p-5">
              <div className="flex items-start gap-3.5">
                <Skeleton className="size-14 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                </div>
              </div>
              <Skeleton className="mt-4 h-6 w-2/3" />
              <Skeleton className="mt-4 h-8.5 w-full" />
            </Card>
          ))}
        </div>
      ) : ngos.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No NGOs match your filters"
          description="Try a different cause or city, or include unverified organisations."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ngos.map((ngo, index) => (
              <NgoCard key={ngo.id} ngo={ngo} index={index} onDonate={setDonationNgo} onView={setProfileNgo} />
            ))}
          </div>
          <Pagination
            className="mt-6"
            page={ngosQ.data?.page ?? 1}
            pageCount={ngosQ.data?.pageCount ?? 1}
            pageSize={PAGE_SIZE}
            total={ngosQ.data?.total ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <DonationDialog
        open={Boolean(donationNgo)}
        onOpenChange={(open) => !open && setDonationNgo(null)}
        ngo={donationNgo ? { id: donationNgo.id, name: donationNgo.name } : null}
        campaignOptions={campaignOptions}
      />
      <NgoProfileDialog
        ngo={profileNgo}
        open={Boolean(profileNgo)}
        onOpenChange={(open) => !open && setProfileNgo(null)}
        onDonate={setDonationNgo}
      />
    </div>
  );
}

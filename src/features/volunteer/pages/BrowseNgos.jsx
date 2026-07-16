import { useEffect, useState } from 'react';
import { SearchX } from 'lucide-react';
import { CAUSES } from '@/constants/enums';
import { CITIES } from '@/data/pools';
import { useDebounce } from '@/hooks/useDebounce';
import { useNgosList } from '@/hooks/queries/useNgos';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { SearchInput } from '@/components/shared/SearchInput';
import { NgoCard, NgoCardSkeleton } from '../components/NgoCard';

const PAGE_SIZE = 12;

const CAUSE_OPTIONS = [{ value: 'all', label: 'All causes' }, ...CAUSES.map((c) => ({ value: c, label: c }))];
const CITY_OPTIONS = [{ value: 'all', label: 'All cities' }, ...CITIES.map((c) => ({ value: c, label: c }))];

export default function BrowseNgos() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [cause, setCause] = useState('all');
  const [city, setCity] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, cause, city, verifiedOnly]);

  const { data, isLoading, isError, refetch } = useNgosList({
    search: debouncedSearch || undefined,
    cause: cause === 'all' ? undefined : cause,
    city: city === 'all' ? undefined : city,
    verified: verifiedOnly || undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  const rows = data?.rows ?? [];
  const hasFilters = Boolean(search) || cause !== 'all' || city !== 'all' || verifiedOnly;

  function clearFilters() {
    setSearch('');
    setCause('all');
    setCity('all');
    setVerifiedOnly(false);
  }

  return (
    <div>
      <PageHeader
        title="Browse NGOs"
        description="Discover organisations doing meaningful work — follow the ones whose mission speaks to you."
      />

      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search NGOs or cities…"
          className="w-full sm:w-64"
        />
        <Select
          value={cause}
          onValueChange={setCause}
          options={CAUSE_OPTIONS}
          placeholder="Cause"
          className="w-full sm:w-48"
          aria-label="Filter by cause"
        />
        <Select
          value={city}
          onValueChange={setCity}
          options={CITY_OPTIONS}
          placeholder="City"
          className="w-full sm:w-40"
          aria-label="Filter by city"
        />
        <div className="flex items-center gap-2.5 rounded-input border border-border bg-surface px-3.5 py-2 shadow-xs">
          <Switch id="verified-only" checked={verifiedOnly} onCheckedChange={setVerifiedOnly} />
          <label htmlFor="verified-only" className="cursor-pointer select-none text-[13px] font-medium text-text">
            Verified only
          </label>
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <NgoCardSkeleton key={i} />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-card border border-border bg-surface">
          <EmptyState
            icon={SearchX}
            title="No NGOs match your filters"
            description="Try a different cause or city, or include unverified organisations."
            actionLabel={hasFilters ? 'Clear filters' : undefined}
            onAction={hasFilters ? clearFilters : undefined}
          />
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((ngo, index) => (
              <NgoCard key={ngo.id} ngo={ngo} index={index} />
            ))}
          </div>
          <Pagination
            page={page}
            pageCount={data.pageCount}
            pageSize={PAGE_SIZE}
            total={data.total}
            onPageChange={setPage}
            className="mt-6"
          />
        </>
      )}
    </div>
  );
}

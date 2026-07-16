import { useEffect, useState } from 'react';
import { Globe, LayoutGrid, MapPin, SearchX } from 'lucide-react';
import { CAUSES, EVENT_CATEGORIES } from '@/constants/enums';
import { CITIES } from '@/data/pools';
import { useDebounce } from '@/hooks/useDebounce';
import { useEventsList } from '@/hooks/queries/useEvents';
import { Pagination } from '@/components/ui/Pagination';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { SearchInput } from '@/components/shared/SearchInput';
import { EventCard, EventCardSkeleton } from '../components/EventCard';

const PAGE_SIZE = 12;

const withAll = (label, values) => [
  { value: 'all', label },
  ...values.map((value) => ({ value, label: value })),
];

const CATEGORY_OPTIONS = withAll('All categories', EVENT_CATEGORIES);
const CAUSE_OPTIONS = withAll('All causes', CAUSES);
const CITY_OPTIONS = withAll('All cities', CITIES);

const MODE_OPTIONS = [
  { value: 'all', label: 'All', icon: LayoutGrid },
  { value: 'onsite', label: 'On-site', icon: MapPin },
  { value: 'remote', label: 'Remote', icon: Globe },
];

export default function BrowseEvents() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [category, setCategory] = useState('all');
  const [cause, setCause] = useState('all');
  const [city, setCity] = useState('all');
  const [mode, setMode] = useState('all');
  const [page, setPage] = useState(1);

  // Any filter change returns to the first page of results.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, category, cause, city, mode]);

  const { data, isLoading, isError, refetch } = useEventsList({
    search: debouncedSearch || undefined,
    category,
    cause,
    city,
    mode,
    upcoming: true,
    page,
    pageSize: PAGE_SIZE,
  });

  const rows = data?.rows ?? [];
  const hasFilters =
    Boolean(search) || category !== 'all' || cause !== 'all' || city !== 'all' || mode !== 'all';

  function clearFilters() {
    setSearch('');
    setCategory('all');
    setCause('all');
    setCity('all');
    setMode('all');
  }

  return (
    <div>
      <PageHeader
        title="Browse events"
        description="Find upcoming volunteering opportunities across causes, cities and formats."
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search events, NGOs, cities…"
          className="w-full sm:w-64"
        />
        <Select
          value={category}
          onValueChange={setCategory}
          options={CATEGORY_OPTIONS}
          placeholder="Category"
          className="w-full sm:w-44"
          aria-label="Filter by category"
        />
        <Select
          value={cause}
          onValueChange={setCause}
          options={CAUSE_OPTIONS}
          placeholder="Cause"
          className="w-full sm:w-44"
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
        <SegmentedControl ariaLabel="Event mode" options={MODE_OPTIONS} value={mode} onValueChange={setMode} />
      </div>

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-card border border-border bg-surface">
          <EmptyState
            icon={SearchX}
            title="No events match your filters"
            description="Try widening your search — a different cause, city or format might have open spots."
            actionLabel={hasFilters ? 'Clear filters' : undefined}
            onAction={hasFilters ? clearFilters : undefined}
          />
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} />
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

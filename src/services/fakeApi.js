import { useUiStore } from '@/stores/uiStore';

/** Error shape the UI treats like an HTTP failure. */
export class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const CHAOS_RATES = { off: 0, low: 0.03, high: 0.25 };

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function shouldFail() {
  const mode = useUiStore.getState().chaosMode;
  return Math.random() < (CHAOS_RATES[mode] ?? 0);
}

/**
 * Wrap a synchronous db operation as an async "endpoint": simulated latency,
 * occasional injected failure (chaos mode) and cloned results so React Query's
 * cache never aliases live db rows.
 *
 * opts.safe: never fail (auth, resets — flows that must not flake).
 */
export function fakeApi(fn, { latency = [250, 650], safe = false } = {}) {
  return async (...args) => {
    await sleep(latency[0] + Math.random() * (latency[1] - latency[0]));
    if (!safe && shouldFail()) {
      throw new ApiError('Simulated network error — the request did not go through.', 503);
    }
    const result = fn(...args);
    return result === undefined ? undefined : structuredClone(result);
  };
}

/**
 * Server-style list processing: search + filters + sort + pagination.
 * Returns { rows, total, page, pageCount } when pageSize is set, else the array.
 */
export function applyQuery(rows, { search, searchFields = [], filters = {}, sort, page = 1, pageSize } = {}) {
  let out = rows;

  if (search && searchFields.length) {
    const q = search.toLowerCase();
    out = out.filter((row) =>
      searchFields.some((field) => String(row[field] ?? '').toLowerCase().includes(q))
    );
  }

  for (const [field, value] of Object.entries(filters)) {
    if (value == null || value === '' || value === 'all') continue;
    out = out.filter((row) => row[field] === value);
  }

  if (sort?.field) {
    const dir = sort.dir === 'desc' ? -1 : 1;
    out = [...out].sort((a, b) => {
      const av = a[sort.field];
      const bv = b[sort.field];
      if (av === bv) return 0;
      return (av > bv ? 1 : -1) * dir;
    });
  }

  if (!pageSize) return out;

  const total = out.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, pageCount);
  return {
    rows: out.slice((safePage - 1) * pageSize, safePage * pageSize),
    total,
    page: safePage,
    pageCount,
  };
}

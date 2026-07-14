import { storage } from '@/lib/storage';
import { buildSeed } from '@/data/seed';

/**
 * localStorage-backed database with an in-memory cache.
 * - Versioned: bumping SCHEMA_VERSION reseeds stale installs automatically.
 * - All reads are memory-fast; writes persist with a short debounce.
 * - Services must never hand cache rows to the UI directly — fakeApi clones.
 */
const KEY = 'sahayog.db';
const SCHEMA_VERSION = 1;

let cache = null;
let persistTimer = null;

function persistNow() {
  if (!cache) return;
  const ok = storage.set(KEY, cache);
  if (!ok) {
    console.warn('[sahayog] Could not persist demo data — storage is full or blocked.');
  }
}

function schedulePersist() {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(persistNow, 150);
}

export function initDb() {
  if (cache) return cache;
  const stored = storage.get(KEY);
  if (stored && stored.__version === SCHEMA_VERSION) {
    cache = stored;
  } else {
    cache = buildSeed();
    cache.__version = SCHEMA_VERSION;
    persistNow();
  }
  window.addEventListener('beforeunload', persistNow);
  return cache;
}

function collection(name) {
  if (!cache) initDb();
  if (!Array.isArray(cache[name])) cache[name] = [];
  return cache[name];
}

export const db = {
  all: (name) => collection(name),

  byId: (name, rowId) => collection(name).find((row) => row.id === rowId) ?? null,

  where: (name, predicate) => collection(name).filter(predicate),

  insert(name, doc) {
    collection(name).push(doc);
    schedulePersist();
    return doc;
  },

  update(name, rowId, patch) {
    const row = db.byId(name, rowId);
    if (!row) return null;
    Object.assign(row, typeof patch === 'function' ? patch(row) : patch);
    schedulePersist();
    return row;
  },

  remove(name, rowId) {
    const rows = collection(name);
    const index = rows.findIndex((row) => row.id === rowId);
    if (index === -1) return false;
    rows.splice(index, 1);
    schedulePersist();
    return true;
  },

  /** Non-array root values (e.g. the analytics rollup object). */
  value: (name) => {
    if (!cache) initDb();
    return cache[name];
  },

  /** Dev Tools: wipe local changes and reseed the demo data. */
  reset() {
    cache = buildSeed();
    cache.__version = SCHEMA_VERSION;
    persistNow();
  },

  flush: persistNow,
};

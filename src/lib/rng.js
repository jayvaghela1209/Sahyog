/**
 * Deterministic pseudo-random generator (mulberry32) used by the seed builder.
 * Same seed → identical demo database on every machine, which keeps IDs,
 * certificate codes and screenshots stable across installs.
 */
export function createRng(seed) {
  let a = seed >>> 0;

  const next = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min, max) => Math.floor(next() * (max - min + 1)) + min;
  const pick = (arr) => arr[int(0, arr.length - 1)];
  const bool = (probability = 0.5) => next() < probability;

  return {
    next,
    int,
    pick,
    bool,

    /** Pick `count` distinct items. */
    sample(arr, count) {
      const copy = [...arr];
      const out = [];
      const n = Math.min(count, copy.length);
      for (let i = 0; i < n; i += 1) {
        out.push(copy.splice(int(0, copy.length - 1), 1)[0]);
      }
      return out;
    },

    shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = int(0, i);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },

    /** Weighted pick from { value: weight } pairs. */
    weighted(map) {
      const entries = Object.entries(map);
      const total = entries.reduce((sum, [, w]) => sum + w, 0);
      let roll = next() * total;
      for (const [value, weight] of entries) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      return entries[entries.length - 1][0];
    },

    /** Random ISO timestamp between two dates. */
    date(from, to) {
      const start = new Date(from).getTime();
      const end = new Date(to).getTime();
      return new Date(start + next() * (end - start)).toISOString();
    },
  };
}

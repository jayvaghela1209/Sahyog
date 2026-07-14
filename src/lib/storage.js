/**
 * Safe localStorage wrapper — JSON in/out, quota-aware, never throws.
 * All persistence in the app funnels through here so a blocked or full
 * storage degrades gracefully instead of crashing the UI.
 */

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  /** Returns false when the write failed (quota exceeded / storage blocked). */
  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },

  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

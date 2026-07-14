let counter = 0;

/**
 * Ids for entities created at runtime (seed data uses its own sequential ids).
 * Prefix keeps ids greppable: `evt_m4x2k91q_3`.
 */
export function makeId(prefix) {
  counter += 1;
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}_${counter}`;
}

/** Certificate-style human code: SAH-2026-8F3KQ. */
export function makeCode(prefix = 'SAH') {
  const block = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${prefix}-${new Date().getFullYear()}-${block}`;
}

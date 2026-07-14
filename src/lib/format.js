const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat('en-IN');

/** ₹12,45,000 — Indian digit grouping. */
export const formatINR = (value) => inr.format(value ?? 0);

/** ₹1.2 Cr / ₹45 L / ₹80 K — compact Indian units for stat tiles. */
export function formatINRCompact(value) {
  const v = Math.abs(value ?? 0);
  const sign = value < 0 ? '-' : '';
  if (v >= 1e7) return `${sign}₹${trimZero((v / 1e7).toFixed(2))} Cr`;
  if (v >= 1e5) return `${sign}₹${trimZero((v / 1e5).toFixed(1))} L`;
  if (v >= 1e3) return `${sign}₹${trimZero((v / 1e3).toFixed(1))} K`;
  return `${sign}₹${v}`;
}

export const formatNumber = (value) => number.format(value ?? 0);

export function formatCompact(value) {
  const v = Math.abs(value ?? 0);
  const sign = value < 0 ? '-' : '';
  if (v >= 1e6) return `${sign}${trimZero((v / 1e6).toFixed(1))}M`;
  if (v >= 1e3) return `${sign}${trimZero((v / 1e3).toFixed(1))}K`;
  return `${sign}${v}`;
}

export const formatPercent = (value, digits = 0) => `${(value ?? 0).toFixed(digits)}%`;

export const formatHours = (value) => `${formatNumber(Math.round(value ?? 0))} hrs`;

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function truncate(text = '', length = 80) {
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

export const titleCase = (text = '') =>
  text.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function trimZero(str) {
  return str.replace(/\.0+$/, '');
}

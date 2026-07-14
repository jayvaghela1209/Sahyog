import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import duration from 'dayjs/plugin/duration';
import isBetween from 'dayjs/plugin/isBetween';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(relativeTime);
dayjs.extend(duration);
dayjs.extend(isBetween);
dayjs.extend(isSameOrAfter);

export { dayjs };

export const formatDate = (d) => (d ? dayjs(d).format('D MMM YYYY') : '—');
export const formatDateTime = (d) => (d ? dayjs(d).format('D MMM YYYY, h:mm A') : '—');
export const formatTime = (d) => (d ? dayjs(d).format('h:mm A') : '—');
export const fromNow = (d) => (d ? dayjs(d).fromNow() : '—');
export const formatMonth = (d) => (d ? dayjs(d).format('MMM YYYY') : '—');

/** "12 Mar" or "12–14 Mar 2026" for multi-day events. */
export function formatDateRange(start, end) {
  const s = dayjs(start);
  const e = dayjs(end);
  if (!start) return '—';
  if (!end || s.isSame(e, 'day')) return s.format('D MMM YYYY');
  if (s.isSame(e, 'month')) return `${s.format('D')}–${e.format('D MMM YYYY')}`;
  return `${s.format('D MMM')} – ${e.format('D MMM YYYY')}`;
}

export const isPast = (d) => dayjs(d).isBefore(dayjs());
export const isUpcoming = (d) => dayjs(d).isSameOrAfter(dayjs());

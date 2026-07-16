import { formatINR, formatINRCompact, formatNumber } from '@/lib/format';
import { formatDateTime } from '@/lib/date';

/** Keys in report.summary that represent rupee amounts. */
const MONEY_KEY = /spend|amount|budget|donat|raised/i;

export const isMoneyKey = (key) => MONEY_KEY.test(key);

/** "totalSpend" → "Total spend" */
export function humanizeKey(key = '') {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Formats a summary value — compact rupees for chips, full rupees for documents. */
export function formatSummaryValue(key, value, { compact = true } = {}) {
  if (typeof value !== 'number') return String(value ?? '—');
  if (isMoneyKey(key)) return compact ? formatINRCompact(value) : formatINR(value);
  return formatNumber(value);
}

export function reportFileName(report) {
  const slug = String(report?.title ?? 'report')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'report'}.html`;
}

function esc(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Builds a clean, standalone, branded HTML document for a generated report.
 * Used by both the Reports page and the Downloads centre.
 */
export function buildReportHtml(report, companyName = '') {
  const rows = Object.entries(report?.summary ?? {})
    .map(
      ([key, value]) => `
        <tr>
          <td class="metric">${esc(humanizeKey(key))}</td>
          <td class="value">${esc(formatSummaryValue(key, value, { compact: false }))}</td>
        </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(report.title)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 48px 24px; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: #f4f5f7; color: #1c2433; }
  .sheet { max-width: 720px; margin: 0 auto; background: #ffffff; border: 1px solid #e3e6ec; border-radius: 16px; overflow: hidden; }
  .masthead { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 28px 36px; background: #1f3864; color: #ffffff; }
  .wordmark { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
  .wordmark span { color: #d4af54; }
  .company { font-size: 14px; opacity: 0.85; text-align: right; }
  .body { padding: 36px; }
  h1 { margin: 0 0 6px; font-size: 24px; letter-spacing: -0.01em; }
  .meta { margin: 0 0 28px; font-size: 13px; color: #5b6474; }
  .meta strong { color: #1c2433; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  caption { text-align: left; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #5b6474; padding-bottom: 10px; }
  td { padding: 12px 14px; border-bottom: 1px solid #eceef2; }
  tr:last-child td { border-bottom: none; }
  .metric { color: #5b6474; }
  .value { text-align: right; font-weight: 700; font-variant-numeric: tabular-nums; }
  tbody tr:nth-child(odd) { background: #f8f9fb; }
  .footer { padding: 20px 36px 28px; border-top: 1px solid #eceef2; font-size: 12px; line-height: 1.6; color: #8a91a0; }
</style>
</head>
<body>
  <div class="sheet">
    <header class="masthead">
      <div class="wordmark">Sahayog<span>.</span></div>
      <div class="company">${esc(companyName)}</div>
    </header>
    <main class="body">
      <h1>${esc(report.title)}</h1>
      <p class="meta">
        <strong>${esc(report.period ?? '')}</strong>
        &nbsp;·&nbsp; Generated ${esc(formatDateTime(report.generatedAt))}
        &nbsp;·&nbsp; Status: ${esc(report.status ?? 'ready')}
      </p>
      <table>
        <caption>Summary</caption>
        <tbody>${rows}</tbody>
      </table>
    </main>
    <footer class="footer">
      Prepared with Sahayog — the volunteering &amp; CSR compliance platform. Figures reflect activity recorded
      on the platform and assist with Schedule VII alignment; consult your auditor for statutory filings.
    </footer>
  </div>
</body>
</html>`;
}

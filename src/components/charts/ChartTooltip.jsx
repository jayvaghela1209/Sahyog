/** Custom Recharts tooltip — rounded card, token-driven. */
export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-36 rounded-xl border border-border bg-surface px-3.5 py-2.5 shadow-lg">
      {label != null && <p className="mb-1.5 text-xs font-medium text-muted">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.dataKey ?? entry.name} className="flex items-center justify-between gap-4 text-[13px]">
            <span className="flex items-center gap-1.5 text-muted">
              <span className="size-2 rounded-full" style={{ background: entry.color ?? entry.fill }} aria-hidden />
              {entry.name}
            </span>
            <span className="stat-figure font-semibold text-text">
              {formatter ? formatter(entry.value, entry) : entry.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

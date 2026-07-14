import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { cn } from '@/lib/cn';
import { useChartTheme } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

/**
 * data: [{ name, value }] — renders a donut with a side legend and an
 * optional center label.
 */
export function DonutChart({ data = [], height = 224, centerLabel, centerValue, formatter, className }) {
  const chart = useChartTheme();
  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className={cn('flex w-full flex-col items-center gap-5 sm:flex-row', className)}>
      <div className="relative shrink-0" style={{ width: height, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<ChartTooltip formatter={formatter} />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="92%"
              paddingAngle={data.length > 1 ? 2.5 : 0}
              cornerRadius={5}
              strokeWidth={0}
              animationDuration={800}
            >
              {data.map((entry, i) => (
                <Cell key={entry.name} fill={chart.series[i % chart.series.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {(centerLabel || centerValue) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            {centerValue && <span className="stat-figure text-xl font-bold text-text">{centerValue}</span>}
            {centerLabel && <span className="text-xs text-muted">{centerLabel}</span>}
          </div>
        )}
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-2">
        {data.map((entry, i) => (
          <li key={entry.name} className="flex items-center justify-between gap-3 text-[13px]">
            <span className="flex min-w-0 items-center gap-2 text-muted">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: chart.series[i % chart.series.length] }}
                aria-hidden
              />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="stat-figure shrink-0 font-semibold text-text">
              {formatter ? formatter(entry.value) : entry.value}
              <span className="ml-1.5 font-normal text-faint">
                {total > 0 ? `${Math.round((entry.value / total) * 100)}%` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

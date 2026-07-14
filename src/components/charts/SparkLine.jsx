import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { useId } from 'react';
import { useChartTheme } from './chartTheme';

/** Tiny inline trend for stat cards. data: [{ v }] or numbers. */
export function SparkLine({ data = [], height = 36, colorIndex = 0, tone }) {
  const chart = useChartTheme();
  const gradientId = useId();
  const rows = data.map((d) => (typeof d === 'number' ? { v: d } : d));
  const color = tone === 'success' ? chart.success : tone === 'danger' ? chart.danger : chart.series[colorIndex];

  return (
    <div style={{ height }} className="w-full" aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            animationDuration={600}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

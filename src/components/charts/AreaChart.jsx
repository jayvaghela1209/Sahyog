import { Area, AreaChart as ReAreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { useId } from 'react';
import { cn } from '@/lib/cn';
import { useChartTheme, AXIS_PROPS } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

/**
 * series: [{ key, name, colorIndex? }] — gradient-filled area(s).
 * Height is fixed by the wrapper (ResponsiveContainer needs a sized parent).
 */
export function AreaChart({ data = [], xKey, series = [], height = 256, formatter, yFormatter, className }) {
  const chart = useChartTheme();
  const gradientId = useId();

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReAreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            {series.map((s, i) => {
              const color = chart.series[s.colorIndex ?? i];
              return (
                <linearGradient key={s.key} id={`${gradientId}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              );
            })}
          </defs>
          <CartesianGrid stroke={chart.grid} strokeDasharray="0" vertical={false} />
          <XAxis dataKey={xKey} {...AXIS_PROPS} stroke={chart.axis} dy={6} />
          <YAxis {...AXIS_PROPS} stroke={chart.axis} width={44} tickFormatter={yFormatter} />
          <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ stroke: chart.grid }} />
          {series.map((s, i) => {
            const color = chart.series[s.colorIndex ?? i];
            return (
              <Area
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stroke={color}
                strokeWidth={2.5}
                fill={`url(#${gradientId}-${s.key})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface)' }}
                animationDuration={800}
              />
            );
          })}
        </ReAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

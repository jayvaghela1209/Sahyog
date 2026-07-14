import { Bar, BarChart as ReBarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { cn } from '@/lib/cn';
import { useChartTheme, AXIS_PROPS } from './chartTheme';
import { ChartTooltip } from './ChartTooltip';

/** series: [{ key, name, colorIndex?, stackId? }] */
export function BarChart({
  data = [],
  xKey,
  series = [],
  height = 256,
  layout = 'horizontal',
  formatter,
  yFormatter,
  showLegend = false,
  className,
}) {
  const chart = useChartTheme();
  const vertical = layout === 'vertical';

  return (
    <div className={cn('w-full', className)} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ReBarChart
          data={data}
          layout={layout}
          margin={{ top: 8, right: 8, bottom: 0, left: vertical ? 8 : 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid stroke={chart.grid} vertical={vertical} horizontal={!vertical} />
          {vertical ? (
            <>
              <XAxis type="number" {...AXIS_PROPS} stroke={chart.axis} tickFormatter={yFormatter} />
              <YAxis type="category" dataKey={xKey} {...AXIS_PROPS} stroke={chart.axis} width={110} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} {...AXIS_PROPS} stroke={chart.axis} dy={6} />
              <YAxis {...AXIS_PROPS} stroke={chart.axis} width={44} tickFormatter={yFormatter} />
            </>
          )}
          <Tooltip content={<ChartTooltip formatter={formatter} />} cursor={{ fill: 'var(--surface-2)' }} />
          {showLegend && (
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: chart.text }} />
          )}
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.name}
              stackId={s.stackId}
              fill={chart.series[s.colorIndex ?? i]}
              radius={s.stackId ? 0 : vertical ? [0, 6, 6, 0] : [6, 6, 0, 0]}
              maxBarSize={40}
              animationDuration={700}
            />
          ))}
        </ReBarChart>
      </ResponsiveContainer>
    </div>
  );
}

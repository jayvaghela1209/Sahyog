import { useMemo } from 'react';
import { useThemeStore } from '@/stores/themeStore';

/**
 * Chart colors resolve from the live CSS tokens so Recharts follows the theme.
 * Components re-render on theme change via the store subscription.
 */
export function useChartTheme() {
  const theme = useThemeStore((s) => s.theme);

  return useMemo(() => {
    const css = getComputedStyle(document.documentElement);
    const read = (name) => css.getPropertyValue(name).trim();
    return {
      theme,
      series: [
        read('--chart-1'),
        read('--chart-2'),
        read('--chart-3'),
        read('--chart-4'),
        read('--chart-5'),
        read('--chart-6'),
      ],
      grid: read('--chart-grid'),
      text: read('--muted'),
      axis: read('--faint'),
      success: read('--success'),
      danger: read('--danger'),
    };
  }, [theme]);
}

export const AXIS_PROPS = {
  tickLine: false,
  axisLine: false,
  fontSize: 12,
  fontFamily: "'Space Grotesk Variable', sans-serif",
};

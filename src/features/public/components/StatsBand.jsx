import { PLATFORM_STATS } from '@/data/content';
import { Reveal } from './Section';

export function StatsBand() {
  return (
    <div className="border-y border-border bg-surface">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4">
        {PLATFORM_STATS.map((stat, index) => (
          <Reveal key={stat.label} delay={index * 0.07} className="text-center">
            <p className="stat-figure text-3xl font-bold text-primary sm:text-4xl">{stat.value}</p>
            <p className="mt-1.5 text-[13px] text-muted">{stat.label}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

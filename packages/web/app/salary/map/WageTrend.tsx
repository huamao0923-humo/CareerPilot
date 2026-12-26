import { HoverTip } from '@/components/map/HoverTip';
import { formatWan } from '@/lib/format';
import { NATIONAL, wageTrend } from '@/lib/wages';

const WIDTH = 400;
const HEIGHT = 180;
const PLOT = { left: 30, right: 344, top: 12, bottom: 150 };
/** 圖會隨寬度縮放，手機上要用較大的單位才看得清楚 */
const SMALL = 'text-[13px] sm:text-[9px]';
const LABEL = 'text-[14px] sm:text-[10px]';
/** 兩條線的標籤最小間距，太近時往上下推開 */
const LABEL_GAP = 18;

export function WageTrend({ city }: { city: string }) {
  const local = wageTrend(city);
  const national = wageTrend(NATIONAL);
  const values = [...local, ...national].map(({ median }) => median / 10_000);
  const low = Math.floor(Math.min(...values) / 5) * 5;
  const high = Math.ceil(Math.max(...values) / 5) * 5;
  const step = high - low > 20 ? 10 : 5;
  const ticks = Array.from({ length: Math.floor((high - low) / step) + 1 }, (_, i) => low + i * step);

  const x = (index: number) => PLOT.left + (index / (local.length - 1)) * (PLOT.right - PLOT.left);
  const y = (median: number) =>
    PLOT.bottom - ((median / 10_000 - low) / (high - low)) * (PLOT.bottom - PLOT.top);
  const points = (trend: typeof local) => trend.map(({ median }, i) => `${x(i)},${y(median)}`).join(' ');

  const last = local.length - 1;
  const ends = { local: y(local[last].median), national: y(national[last].median) };
  const push = Math.max(0, LABEL_GAP - Math.abs(ends.local - ends.national)) / 2;
  const localAbove = ends.local <= ends.national;

  return (
    <div>
      <h3 className="font-bold">
        歷年年薪中位數 <span className="text-xs font-normal text-muted-foreground">全部年齡，萬元，未扣除物價</span>
      </h3>
      <HoverTip className="mt-3">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-auto w-full" aria-hidden>
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PLOT.left}
                x2={PLOT.right}
                y1={y(tick * 10_000)}
                y2={y(tick * 10_000)}
                stroke="var(--border)"
              />
              <text
                x={PLOT.left - 8}
                y={y(tick * 10_000)}
                textAnchor="end"
                dominantBaseline="central"
                className={`fill-muted-foreground tabular-nums ${SMALL}`}
              >
                {tick}
              </text>
            </g>
          ))}
          <polyline points={points(national)} fill="none" stroke="var(--input)" strokeWidth={2} strokeLinejoin="round" />
          <polyline points={points(local)} fill="none" stroke="var(--map-3)" strokeWidth={2.5} strokeLinejoin="round" />
          {local.map(({ year, median }, i) => (
            <g key={year} data-tip={`${year} 年\n${city} ${formatWan(median)}\n全國 ${formatWan(national[i].median)}`}>
              <rect x={x(i) - 26} y={0} width={52} height={HEIGHT} fill="transparent" />
              <circle cx={x(i)} cy={y(national[i].median)} r={3.5} fill="var(--input)" stroke="var(--card)" strokeWidth={1.5} />
              <circle cx={x(i)} cy={y(median)} r={4.5} fill="var(--map-3)" stroke="var(--card)" strokeWidth={2} />
              <text x={x(i)} y={HEIGHT - 8} textAnchor="middle" className={`fill-muted-foreground tabular-nums ${SMALL}`}>
                {year}
              </text>
            </g>
          ))}
          <text x={PLOT.right + 10} y={ends.local + (localAbove ? -push : push)} dominantBaseline="central" className={`fill-foreground font-semibold ${LABEL}`}>
            {city}
          </text>
          <text x={PLOT.right + 10} y={ends.national + (localAbove ? push : -push)} dominantBaseline="central" className={`fill-muted-foreground ${LABEL}`}>
            全國
          </text>
        </svg>
      </HoverTip>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">看歷年數字</summary>
        <table className="mt-2 w-full tabular-nums">
          <thead>
            <tr className="border-b text-xs text-muted-foreground [&>th]:py-1.5 [&>th]:font-semibold">
              <th scope="col" className="text-left">年度</th>
              <th scope="col" className="text-right">{city}</th>
              <th scope="col" className="text-right">全國</th>
            </tr>
          </thead>
          <tbody>
            {local.map(({ year, median }, i) => (
              <tr key={year} className="border-b last:border-0 [&>*]:py-1.5">
                <th scope="row" className="text-left font-normal">{year}</th>
                <td className="text-right">{formatWan(median)}</td>
                <td className="text-right">{formatWan(national[i].median)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

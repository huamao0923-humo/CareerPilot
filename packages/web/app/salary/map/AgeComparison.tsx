import { HoverTip } from '@/components/map/HoverTip';
import { formatWan } from '@/lib/format';
import { AGE_GROUPS, LATEST_WAGES, NATIONAL } from '@/lib/wages';

/** 長條是縣市、直線是全國；兩者共用同一個從 0 開始的刻度。 */
export function AgeComparison({ city }: { city: string }) {
  const local = LATEST_WAGES[city];
  const national = LATEST_WAGES[NATIONAL];
  const max = Math.max(...Object.values(local), ...Object.values(national)) * 1.04;
  const percent = (value: number) => `${(value / max) * 100}%`;

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-bold">各年齡層的年薪中位數</h3>
        <p className="flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-4 rounded-[3px] bg-[var(--map-3)]" /> {city}
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-3.5 w-0.5 bg-foreground" /> 全國
          </span>
        </p>
      </div>
      <HoverTip className="mt-3">
        <ul className="space-y-1">
          {AGE_GROUPS.map(({ key, label }) => (
            <li
              key={key}
              data-tip={`${label}\n${city} ${formatWan(local[key])}\n全國 ${formatWan(national[key])}`}
              className="grid grid-cols-[5.5rem_1fr_4.5rem] items-center gap-3 py-1 text-sm tabular-nums"
            >
              <span className="text-muted-foreground">{label}</span>
              <span className="relative h-4">
                <span
                  className="absolute inset-y-0 left-0 rounded-r-[4px] bg-[var(--map-3)]"
                  style={{ width: percent(local[key]) }}
                />
                <span
                  className="absolute -inset-y-1 w-0.5 bg-foreground ring-1 ring-card"
                  style={{ left: percent(national[key]) }}
                />
              </span>
              <span className="text-right font-semibold">{formatWan(local[key])}</span>
              <span className="sr-only">全國 {formatWan(national[key])}</span>
            </li>
          ))}
        </ul>
      </HoverTip>
    </div>
  );
}

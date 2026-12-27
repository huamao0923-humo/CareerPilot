import Link from 'next/link';
import { useId } from 'react';
import { levelOf, toLevels } from '@/lib/choropleth';
import type { MapArea, MapShape } from '@/lib/maps/types';
import { cn } from '@/lib/utils';
import { HoverTip, MapLift } from './HoverTip';
import './taiwan-map.css';

interface TaiwanMapProps {
  shape: MapShape;
  /** 地圖的說明，給讀屏使用 */
  label: string;
  /** 行政區名稱 → 數值；沒有列出的行政區顯示為沒有資料 */
  values: Record<string, number>;
  format: (value: number) => string;
  /** 圖例標題，例如「全年總薪資中位數」 */
  legend: string;
  emptyLabel: string;
  hrefFor: (name: string) => string;
  selected?: string;
  className?: string;
}

const FONT_SIZE = 13;
/** 外框中心不在陸地上，或會壓到被包住的縣市時，標籤要移開 */
const LABEL_SHIFT: Record<string, { x: number; y: number }> = {
  新北市: { x: -7, y: 25 },
  嘉義縣: { x: 22, y: 5 },
  彰化縣: { x: 4, y: 0 },
  屏東縣: { x: -6, y: -34 },
};
/** 面積太小放不下名稱的縣市，標在旁邊的海上；line 是引線的起點與終點 */
const LABEL_CALLOUT: Record<string, { x: number; y: number; line?: [number, number, number, number] }> = {
  台北市: { x: 282, y: 20, line: [303, 23, 338, 38] },
  基隆市: { x: 396, y: 20 },
  新竹市: { x: 213, y: 88 },
  嘉義市: { x: 98, y: 348, line: [120, 343, 168, 314] },
};
const NO_DATA = 'var(--map-none)';

/** 分級上色的行政區地圖，每一區都是連結。旁邊必須另外提供同樣數字的清單。 */
export function TaiwanMap({
  shape,
  label,
  values,
  format,
  legend,
  emptyLabel,
  hrefFor,
  selected,
  className,
}: TaiwanMapProps) {
  const mapId = useId();
  const ranges = toLevels(Object.values(values));
  const areas = shape.areas.map((area, index) => {
    const value = values[area.name];
    return {
      ...area,
      areaId: `${mapId}-area-${index}`,
      tip: `${area.name}　${value === undefined ? emptyLabel : format(value)}`,
      level: value === undefined ? undefined : levelOf(value, ranges),
      inset: shape.insets.find((box) => isInside(area, box)),
    };
  });
  const outlined = areas.find(({ name, inset }) => name === selected && !inset);

  return (
    <div className={className}>
      <HoverTip chartKey={label}>
        <svg viewBox={`0 0 ${shape.width} ${shape.height}`} role="group" aria-label={label} className="taiwan-map h-auto w-full overflow-visible">
          {shape.insets.map((box) => (
            <rect key={box.y} {...box} rx={8} fill="none" stroke="var(--border)" strokeDasharray="4 3" />
          ))}
          {areas.map(({ name, path, tip, level, inset, areaId }) => {
            const fill = level ? `var(--map-${level})` : NO_DATA;
            return (
              <Link
                key={name}
                href={hrefFor(name)}
                scroll={false}
                prefetch={false}
                aria-label={tip.replace('　', '，')}
                aria-current={name === selected ? 'true' : undefined}
                data-tip={tip}
                data-area={areaId}
                data-region={name}
                className="group outline-none"
              >
                {/* 離島太小：整個外框都可以點，並用同色描邊加粗 */}
                {inset && (
                  <rect
                    {...inset}
                    rx={8}
                    fill="transparent"
                    className={cn('group-focus-visible:stroke-brand-navy', name === selected && 'stroke-brand-navy')}
                    strokeWidth={2}
                  />
                )}
                <path
                  id={areaId}
                  d={path}
                  fill={fill}
                  stroke={inset ? fill : 'var(--card)'}
                  strokeWidth={inset ? 3 : 1.25}
                  strokeLinejoin="round"
                  className={cn(
                    !inset && 'group-focus-visible:stroke-brand-navy group-focus-visible:[stroke-width:3px]'
                  )}
                />
              </Link>
            );
          })}
          {/* 外框另外畫在最上層，不調換區域順序，鍵盤焦點才不會跑掉；深藍線外再墊一圈白，深色區塊旁才看得清楚 */}
          {outlined && (
            <g aria-hidden className="pointer-events-none" fill="none" strokeLinejoin="round">
              <path d={outlined.path} stroke="var(--card)" strokeWidth={7} />
              <path d={outlined.path} stroke="var(--brand-navy)" strokeWidth={3} />
            </g>
          )}
          {/* 只讓上層副本移動，避免滑鼠在縣市邊界反覆移入移出。 */}
          <g aria-hidden className="pointer-events-none">
            {areas.map(({ areaId }) => <MapLift key={areaId} area={areaId} />)}
          </g>
          {/* 標籤最後畫，才不會被相鄰的區域蓋住 */}
          <g aria-hidden className="pointer-events-none font-semibold" fontSize={FONT_SIZE} textAnchor="middle" dominantBaseline="central">
            {areas.map(({ name, x, y, w, h, level, inset, areaId }) => {
              if (inset) {
                return (
                  <text key={name} x={inset.x + inset.width / 2} y={inset.y - 9} className="fill-foreground">
                    {name}
                  </text>
                );
              }
              const callout = LABEL_CALLOUT[name];
              if (callout) {
                const [x1, y1, x2, y2] = callout.line ?? [];
                return (
                  <g key={name}>
                    {callout.line && <line {...{ x1, y1, x2, y2 }} stroke="var(--foreground)" />}
                    <text x={callout.x} y={callout.y} className="fill-foreground">
                      {name}
                    </text>
                  </g>
                );
              }
              if (w < name.length * FONT_SIZE + 14 || h < 30) return null;
              const shift = LABEL_SHIFT[name] ?? { x: 0, y: 0 };
              const onDark = level !== undefined && level >= 3;
              return (
                <MapLift key={name} area={areaId}>
                  <text
                    x={x + shift.x}
                    y={y + shift.y}
                    className={onDark ? 'fill-white' : 'fill-foreground'}
                    // 白字疊在中間色階上對比不足，字的外緣補深色
                    {...(onDark && { stroke: 'var(--map-5)', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' })}
                  >
                    {name}
                  </text>
                </MapLift>
              );
            })}
          </g>
        </svg>
      </HoverTip>

      <div className="mt-4">
        <p className="text-xs font-semibold text-muted-foreground">{legend}</p>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs tabular-nums">
          {ranges.map(({ level, min, max }) => (
            <LegendItem key={level} color={`var(--map-${level})`}>
              {/* 區間只在最後寫一次單位 */}
              {min === max ? format(min) : `${format(min).split(' ')[0]}–${format(max)}`}
            </LegendItem>
          ))}
          {shape.areas.some(({ name }) => values[name] === undefined) && (
            <LegendItem color={NO_DATA}>{emptyLabel}</LegendItem>
          )}
        </ul>
      </div>
    </div>
  );
}

function LegendItem({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden className="size-3 rounded-[3px]" style={{ background: color }} />
      {children}
    </li>
  );
}

const isInside = ({ x, y }: MapArea, box: MapShape['insets'][number]) =>
  x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;

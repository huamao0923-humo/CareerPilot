'use client';

import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { Map, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MapDatum {
  name: string;
  avgSalary: number; // 千元 (k)
  avgSalaryRaw: number;
  companyCount: number;
  realPostCount: number;
  interviewCount?: number;
  workCount?: number;
  dominantIndustry: string;
  sourceType: 'GOV' | 'PLATFORM';
}

interface Props {
  data: MapDatum[];
  onCityClick?: (city: MapDatum) => void;
  className?: string;
}

const GEO_URL = '/taiwan-counties.json';

// 城市名稱正規化（地圖檔用「臺」、DB 可能用「台」）
function normalizeCityName(name: string): string {
  return (name || '').replace('台', '臺');
}

export default function TaiwanMap3D({ data, onCityClick, className }: Props) {
  const [hovered, setHovered] = useState<MapDatum | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // 用 ResizeObserver 追蹤容器寬度，避免在 render 中讀 ref
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setContainerWidth(el.clientWidth);
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 動態色階：依資料 min/max 拉開
  const { colorScale, salaryRange } = useMemo(() => {
    const salaries = data.map((d) => d.avgSalary).filter((s) => s > 0);
    if (salaries.length === 0) {
      return {
        colorScale: scaleLinear<string>().range(['#e2e8f0', '#e2e8f0']),
        salaryRange: { min: 0, mid: 0, max: 0 },
      };
    }
    const min = Math.min(...salaries);
    const max = Math.max(...salaries);
    const mid = Math.round((min + max) / 2);
    return {
      colorScale: scaleLinear<string>()
        .domain([min, mid, max])
        .range([
          'oklch(0.85 0.05 230)', // 低薪：淺藍
          'oklch(0.6 0.2 270)', // 中段：紫
          'oklch(0.65 0.22 25)', // 高薪：珊瑚紅
        ]),
      salaryRange: { min, mid, max },
    };
  }, [data]);

  // 防止 tooltip 跑出視窗（clamp 到容器內）
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setTooltipPos({ x, y });
  }, []);

  const findCityData = useCallback(
    (geoName: string) => {
      const target = normalizeCityName(geoName);
      return data.find((d) => normalizeCityName(d.name) === target);
    },
    [data],
  );

  const handleClick = useCallback(
    (city: MapDatum) => {
      onCityClick?.(city);
    },
    [onCityClick],
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full overflow-hidden rounded-[var(--radius-lg)] border border-border/60 bg-gradient-to-b from-background via-card to-muted/30 shadow-sm',
        'h-[480px] md:h-[600px]',
        className,
      )}
    >
      {/* 標題 */}
      <div className="pointer-events-none absolute left-5 top-5 z-20 select-none md:left-6 md:top-6">
        <div className="flex items-center gap-2">
          <div className="flex size-10 items-center justify-center rounded-[var(--radius)] bg-primary/10 text-primary">
            <Map className="size-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-foreground tracking-tight md:text-lg">
              台灣職場戰情室
            </h3>
            <p className="text-[11px] font-medium text-muted-foreground md:text-xs">
              即時透視全台薪資熱點 · 點擊縣市看細節
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-3 inline-block rounded-[var(--radius)] border border-border/60 bg-card/80 p-3 backdrop-blur-sm">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-[10px] font-bold text-muted-foreground">
            <span className="tabular-nums">{salaryRange.min}k</span>
            <span className="tracking-widest">年薪熱度</span>
            <span className="tabular-nums">{salaryRange.max}k+</span>
          </div>
          <div
            className="h-2 w-44 rounded-full"
            style={{
              backgroundImage:
                'linear-gradient(to right, oklch(0.85 0.05 230), oklch(0.6 0.2 270), oklch(0.65 0.22 25))',
            }}
          />
        </div>
      </div>

      {/* 右上 badge */}
      <div className="pointer-events-none absolute right-5 top-5 z-20 hidden md:block">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-brand/30 bg-violet-brand/10 px-3 py-1.5 text-[11px] font-bold text-violet-brand">
          <Sparkles className="size-3" />
          3D Interactive
        </div>
      </div>

      {/* 地圖主體（3D 透視） */}
      <div
        className="size-full transition-transform duration-700 ease-out"
        style={{
          transform:
            'perspective(1200px) rotateX(38deg) rotateZ(-2deg) scale(1.4) translateY(-30px)',
          filter: 'drop-shadow(0 25px 25px rgba(0,0,0,0.18))',
        }}
        onMouseLeave={() => setHovered(null)}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ center: [121, 23.6], scale: 7000 }}
          className="size-full"
        >
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const props = geo.properties as { name?: string; NAME_2?: string };
                const geoName = props.NAME_2 || props.name || '';
                const cur = findCityData(geoName);
                const fillColor = cur
                  ? colorScale(cur.avgSalary) ?? 'oklch(0.9 0.005 90)'
                  : 'oklch(0.92 0.005 90)';

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    role="button"
                    aria-label={
                      cur
                        ? `${cur.name}：平均年薪 ${cur.avgSalary}k，${cur.dominantIndustry}`
                        : geoName
                    }
                    tabIndex={cur ? 0 : -1}
                    onMouseEnter={(e) => {
                      if (cur) {
                        setHovered(cur);
                        handleMouseMove(e);
                      }
                    }}
                    onMouseMove={(e) => {
                      if (cur) handleMouseMove(e);
                    }}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => cur && handleClick(cur)}
                    onKeyDown={(e) => {
                      if (cur && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleClick(cur);
                      }
                    }}
                    style={{
                      default: {
                        fill: fillColor,
                        stroke: '#ffffff',
                        strokeWidth: 1,
                        outline: 'none',
                        transition: 'all 0.3s ease',
                      },
                      hover: {
                        fill: 'oklch(0.78 0.16 70)', // amber
                        stroke: '#ffffff',
                        strokeWidth: 2,
                        outline: 'none',
                        cursor: cur ? 'pointer' : 'default',
                        filter:
                          'drop-shadow(0 10px 12px color-mix(in oklch, oklch(0.78 0.16 70) 45%, transparent))',
                      },
                      pressed: {
                        fill: 'oklch(0.7 0.18 60)',
                        outline: 'none',
                      },
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      {/* Hover Tooltip — 跟隨滑鼠但 clamp 在容器內 */}
      {hovered && (
        <div
          className="pointer-events-none absolute z-30 w-60 -translate-x-1/2 -translate-y-full duration-150 animate-in fade-in slide-in-from-bottom-2"
          style={{
            left: containerWidth
              ? Math.min(Math.max(tooltipPos.x, 130), containerWidth - 130)
              : tooltipPos.x,
            top: Math.max(tooltipPos.y - 12, 200),
          }}
        >
          <div className="relative rounded-[var(--radius)] border border-border/40 bg-foreground/95 p-3.5 text-background shadow-lg backdrop-blur">
            <div className="mb-2 flex items-start justify-between gap-2 border-b border-background/10 pb-2">
              <span className="text-base font-extrabold">{hovered.name}</span>
              {hovered.sourceType === 'PLATFORM' ? (
                <span className="shrink-0 rounded-full bg-emerald-brand px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                  站內實測
                </span>
              ) : (
                <span className="shrink-0 rounded-full border border-background/20 px-2 py-0.5 text-[10px] font-bold text-background/70">
                  官方數據
                </span>
              )}
            </div>

            <div className="space-y-2">
              <Row
                label="平均年薪"
                value={
                  <span
                    className={cn(
                      'text-lg font-extrabold tabular-nums',
                      hovered.avgSalary > 900 ? 'text-coral' : 'text-emerald-brand',
                    )}
                  >
                    ${hovered.avgSalary}k
                  </span>
                }
              />
              <Row
                label="優勢產業"
                value={
                  <span className="max-w-[120px] truncate text-xs font-bold text-amber-brand">
                    {hovered.dominantIndustry}
                  </span>
                }
              />
              <div className="mt-2 flex items-center justify-between rounded-[var(--radius-sm)] bg-background/10 px-2.5 py-1.5">
                <span className="text-[10px] font-medium text-background/60">站內情報</span>
                <span className="text-xs font-bold tabular-nums">
                  📄 {hovered.realPostCount} 篇
                  {hovered.interviewCount !== undefined && hovered.workCount !== undefined && (
                    <span className="ml-1 text-[10px] font-medium text-background/60">
                      ({hovered.interviewCount} / {hovered.workCount})
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* tail */}
            <div className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 border-b border-r border-border/40 bg-foreground/95" />
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-medium uppercase tracking-wider text-background/60">
        {label}
      </span>
      {value}
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import type { JobMap } from '@careerpilot/shared';
import { NorthStar } from '@/components/brand/Pathway';
import { QuickRank } from '@/components/salary/QuickRank';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { regionRank, yearChange } from '@/lib/choropleth';
import { formatChangePct, formatDate, formatWan } from '@/lib/format';
import type { MapShape } from '@/lib/maps/types';
import { buildHref } from '@/lib/search-params';
import { LATEST_WAGES, NATIONAL, wageTrend, WAGE_YEAR } from '@/lib/wages';
import { MapCredit } from './MapCredit';
import { TaiwanMap } from './TaiwanMap';

const modes = { median: '年薪中位數', growth: '薪資年增率', jobs: '公開職缺' };
type Mode = keyof typeof modes;
const places = Object.keys(LATEST_WAGES);
const medians = Object.fromEntries(places.map((name) => [name, LATEST_WAGES[name].all]));
const growth = Object.fromEntries(
  places.flatMap((name) => {
    const previous = wageTrend(name).find(({ year }) => year === WAGE_YEAR - 1);
    const change = yearChange(medians[name], previous?.median);
    return change == null ? [] : [[name, change]];
  })
);
const count = (n: number) => `${Math.round(n).toLocaleString('zh-TW')} 筆`;
const formats = { median: formatWan, growth: formatChangePct, jobs: count };

// 螢幕閱讀器直接讀最終數字，只有畫面上的數字補間。
function Metric({ value, mode }: { value: number; mode: Mode }) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const start = current.current;
    if (start === value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.current = value;
      setShown(value);
      return;
    }
    const time = performance.now();
    let frame: number;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, now - time) / 320);
      current.current = t === 1 ? value : start + (value - start) * (1 - (1 - t) ** 3);
      setShown(current.current);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <>
      <span aria-hidden>{formats[mode](mode === 'growth' ? Math.round(shown * 100) / 100 : shown)}</span>
      <span className="sr-only">{formats[mode](value)}</span>
    </>
  );
}

interface Props {
  shape: MapShape;
  jobs: Pick<JobMap, 'total' | 'areas' | 'importedAt'> | null;
}

export function CityExplorer({ shape, jobs }: Props) {
  const [mode, setMode] = useState<Mode>('median');
  const [city, setCity] = useState(NATIONAL);
  const [sheet, setSheet] = useState(false);
  const trigger = useRef<SVGElement | null>(null);
  const counts = new Map(jobs?.areas.map(({ name, jobs }) => [name, jobs]));
  const dataset: Record<string, number | undefined> =
    mode === 'jobs'
      ? { [NATIONAL]: jobs?.total, ...Object.fromEntries(shape.areas.map(({ name }) => [name, counts.get(name) ?? 0])) }
      : mode === 'growth'
        ? growth
        : medians;
  const values: Record<string, number> = {};
  for (const { name } of shape.areas) {
    const amount = dataset[name];
    if (amount != null) values[name] = amount;
  }
  const value = dataset[city];
  const national = dataset[NATIONAL];
  const rank = regionRank(values, city);
  const href = (name: string) =>
    buildHref(mode === 'jobs' ? '/jobs' : '/salary/map', {
      city: name === NATIONAL ? undefined : name,
    });
  const region = (target: EventTarget) => (target as Element).closest<SVGElement>('[data-region]');
  const select = (target: EventTarget) => {
    const name = region(target)?.dataset.region;
    if (name) setCity(name);
  };
  const source =
    mode === 'jobs' && jobs?.importedAt
      ? `台灣就業通 · ${formatDate(jobs.importedAt)} 匯入`
      : `主計總處 · ${WAGE_YEAR} 年本國籍全時員工${mode === 'growth' ? '年薪中位數較上年變化' : ''}`;
  const result = (
    <div className="city-result">
      <p className="flex flex-wrap items-center gap-1 text-sm font-semibold text-muted-foreground">
        <MapPin size={16} aria-hidden />
        {city} · {modes[mode]}
      </p>
      <div className="flex flex-wrap items-center gap-x-4">
        <strong className="city-number">
          {value == null ? '未公布' : <Metric key={mode} value={value} mode={mode} />}
        </strong>
        {rank && (
          <span className="city-rank" key={city}>
            第 {rank} / {Object.keys(values).length} 名
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {value == null
          ? '主計總處未公布此縣市的薪資資料。'
          : city === NATIONAL
            ? '選擇縣市，查看數據與排名。'
            : mode === 'median' && national
              ? `與全國相比 ${formatChangePct(Math.round((value / national - 1) * 1000) / 10)}`
              : national != null && `全國${modes[mode]} ${formats[mode](national)}`}
      </p>
      <Link
        href={href(city)}
        className="mt-3 inline-flex min-h-10 items-center gap-2 font-bold text-primary hover:underline"
      >
        查看{city}
        {mode === 'jobs' ? '職缺' : '薪資與歷年趨勢'} <ArrowRight size={17} aria-hidden />
      </Link>
    </div>
  );

  return (
    <section data-hall="salary" className="city-explorer" aria-labelledby="map-title">
      <div className="city-tools">
        <p aria-hidden className="compass-label">
          <NorthStar /> TAIWAN MAP
        </p>
        <h2 id="map-title" className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">
          在哪裡工作，薪水差多少？
        </h2>
        <div className="mode-switch mt-5" role="group" aria-label="地圖指標">
          {(Object.keys(modes) as Mode[]).map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === mode}
              disabled={key === 'jobs' && !jobs}
              onClick={() => setMode(key)}
            >
              {modes[key]}
            </button>
          ))}
        </div>
        {!jobs && (
          <p className="mt-2 text-sm text-muted-foreground">
            職缺資料暫時無法載入，
            <Link className="underline" href="/jobs">
              前往職缺地圖
            </Link>
          </p>
        )}
        <div className="mt-5 flex items-center justify-between gap-3">
          <select
            aria-label="選擇縣市"
            className="rounded-lg border bg-white px-3 py-2 text-sm font-bold text-heading"
            value={city}
            onChange={(event) => setCity(event.target.value)}
          >
            <option>{NATIONAL}</option>
            {shape.areas.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          <span className="text-right text-xs leading-relaxed text-muted-foreground">{source}</span>
        </div>
        {result}
      </div>
      <div
        className="city-canvas"
        onPointerOver={(event) => {
          if (event.pointerType === 'mouse') select(event.target);
        }}
        onFocus={(event) => select(event.target)}
        onClickCapture={(event) => {
          const anchor = region(event.target);
          if (
            !anchor ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            !window.matchMedia('(max-width: 760px), (pointer: coarse)').matches
          )
            return;
          event.preventDefault();
          trigger.current = anchor;
          select(anchor);
          setSheet(true);
        }}
      >
        <TaiwanMap
          className={mode === 'jobs' ? 'jobs-map' : undefined}
          shape={shape}
          label={`各縣市${modes[mode]}地圖`}
          values={values}
          format={formats[mode]}
          legend={modes[mode]}
          emptyLabel="沒有公布"
          hrefFor={href}
          selected={city}
        />
        <div className="mt-3">
          <MapCredit />
        </div>
      </div>
      <div className="city-rank-tool">
        <QuickRank />
      </div>
      <Dialog open={sheet} onOpenChange={setSheet}>
        <DialogContent
          className="city-sheet"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
        >
          <DialogTitle className="sr-only">
            {city}
            {modes[mode]}
          </DialogTitle>
          <DialogDescription>{source}</DialogDescription>
          {result}
        </DialogContent>
      </Dialog>
    </section>
  );
}

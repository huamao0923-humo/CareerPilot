'use client';

import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Scale, Map, Compass, Trophy, ChevronRight, ChevronDown,
  TrendingUp, AlertCircle, Sparkles, Briefcase,
} from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Eyebrow } from '@/components/brand/Brand';
import { OrbitRings, StarCompass } from '@/components/brand/icons';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/components/providers/AuthProvider';
import { cn } from '@/lib/utils';

// ─── Types ───────────────────────────────────────────────────────────────

interface Offer {
  name: string;
  jobTitle: string;
  salary: number;
  commute: number;
  wlb: number;
  growth: number;
  yearEndMonths: number;
  stockAnnual: number;
  overtime: number;
  annualLeave: number;
  remoteRatio: number;
}

interface Weights {
  salary: number;
  commute: number;
  wlb: number;
  growth: number;
}

interface PercentileData {
  jobTitle: string;
  sampleSize: number;
  sufficient: boolean;
  p25?: number;
  p50?: number;
  p75?: number;
  p90?: number;
  yourPercentile?: number | null;
  message?: string;
}

interface Transition {
  target: string;
  percent: number;
  p50Salary: number | null;
  sampleSize: number;
}

interface CareerTransitionsData {
  fromJobTitle: string;
  sampleSize: number;
  sufficient: boolean;
  transitions: Transition[];
  message?: string;
}

// ─── Defaults & Constants ────────────────────────────────────────────────

const DEFAULT_OFFER_A: Offer = {
  name: '公司 A', jobTitle: '', salary: 45000, commute: 30, wlb: 3, growth: 3,
  yearEndMonths: 2, stockAnnual: 0, overtime: 3, annualLeave: 10, remoteRatio: 0,
};
const DEFAULT_OFFER_B: Offer = {
  name: '公司 B', jobTitle: '', salary: 55000, commute: 50, wlb: 3, growth: 4,
  yearEndMonths: 1.5, stockAnnual: 0, overtime: 3, annualLeave: 10, remoteRatio: 0,
};
const DEFAULT_WEIGHTS: Weights = { salary: 30, commute: 15, wlb: 25, growth: 30 };

// 等價換算常數：以每月 21.67 工作天 × 平均時薪 250 元
const TWD_PER_COMMUTE_MIN_PER_DAY = (250 / 60) * 21.67 * 2; // 雙程 (往返)

const POPULAR_JOB_TITLES = [
  '軟體工程師', '行政專員', '行銷專員', '業務人員', '人資專員', '產品經理',
];

// ─── Score Engine ────────────────────────────────────────────────────────

interface ScoreBreakdown {
  total: number;
  components: {
    salary: number;
    commute: number;
    wlb: number;
    growth: number;
  };
  yearTotalSalary: number;
}

function annualTotal(o: Offer): number {
  return o.salary * 12 + o.yearEndMonths * o.salary + o.stockAnnual;
}

function scoreOffer(o: Offer, weights: Weights, maxAnnual: number, maxCommute: number): ScoreBreakdown {
  const wSum = weights.salary + weights.commute + weights.wlb + weights.growth || 1;
  const wS = weights.salary / wSum;
  const wC = weights.commute / wSum;
  const wW = weights.wlb / wSum;
  const wG = weights.growth / wSum;

  const yearTotal = annualTotal(o);
  const salaryComp = (maxAnnual > 0 ? yearTotal / maxAnnual : 0) * 100 * wS;
  const commuteComp = (maxCommute > 0 ? (1 - o.commute / maxCommute) : 1) * 100 * wC;
  const wlbComp = (o.wlb / 5) * 100 * wW;
  const growthComp = (o.growth / 5) * 100 * wG;

  return {
    total: salaryComp + commuteComp + wlbComp + growthComp,
    components: { salary: salaryComp, commute: commuteComp, wlb: wlbComp, growth: growthComp },
    yearTotalSalary: yearTotal,
  };
}

// ─── Main Component ──────────────────────────────────────────────────────

export default function StrategyClient() {
  const { user } = useAuth();
  const userRef = useRef(user);
  userRef.current = user;

  const [offerA, setOfferA] = useState<Offer>(DEFAULT_OFFER_A);
  const [offerB, setOfferB] = useState<Offer>(DEFAULT_OFFER_B);
  const [weights, setWeights] = useState<Weights>(DEFAULT_WEIGHTS);
  const [calculated, setCalculated] = useState(false);
  const [showExplainer, setShowExplainer] = useState(false);
  const [dirtyA, setDirtyA] = useState(false);
  const [dirtyB, setDirtyB] = useState(false);

  // 個人化預填：登入後若用戶未動過 Offer，把 A 預設為當前職位
  useEffect(() => {
    if (!user || dirtyA) return;
    setOfferA((prev) => ({
      ...prev,
      name: user.companyName || prev.name,
      jobTitle: user.jobTitle || prev.jobTitle,
    }));
  }, [user, dirtyA]);

  // 用 user.jobTitle 拉一次 P50 自動填入 A 的薪水
  useEffect(() => {
    if (!user?.jobTitle || dirtyA) return;
    void (async () => {
      try {
        const res = await fetch(`/api/stats/salary-percentile?jobTitle=${encodeURIComponent(user.jobTitle!)}`);
        if (!res.ok) return;
        const data: PercentileData = await res.json();
        if (data.sufficient && data.p50 && !dirtyA) {
          setOfferA((prev) => ({ ...prev, salary: data.p50! }));
        }
      } catch {
        // 忽略
      }
    })();
  }, [user?.jobTitle, dirtyA]);

  const updateOfferA = useCallback((patch: Partial<Offer>) => {
    setOfferA((prev) => ({ ...prev, ...patch }));
    setDirtyA(true);
    setCalculated(false);
  }, []);

  const updateOfferB = useCallback((patch: Partial<Offer>) => {
    setOfferB((prev) => ({ ...prev, ...patch }));
    setDirtyB(true);
    setCalculated(false);
  }, []);

  const { winner, scoreA, scoreB } = useMemo(() => {
    const maxAnnual = Math.max(annualTotal(offerA), annualTotal(offerB), 1);
    const maxCommute = Math.max(offerA.commute, offerB.commute, 1);
    const sa = scoreOffer(offerA, weights, maxAnnual, maxCommute);
    const sb = scoreOffer(offerB, weights, maxAnnual, maxCommute);
    let w: 'A' | 'B' | 'Tie';
    if (Math.abs(sa.total - sb.total) < 0.5) w = 'Tie';
    else w = sa.total > sb.total ? 'A' : 'B';
    return { winner: w, scoreA: sa, scoreB: sb };
  }, [offerA, offerB, weights]);

  const handleCalculate = () => {
    setCalculated(true);
    setShowExplainer(true);
    setTimeout(() => {
      document.getElementById('winner-explainer')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  return (
    <main className="min-h-screen pb-20">
      <section className="relative hero-bg noise overflow-hidden">
        <OrbitRings tone="#67D6FF" />
        <div aria-hidden className="absolute -right-32 top-1/2 -translate-y-1/2 pointer-events-none">
          <StarCompass size={560} opacity={0.12} />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-12 md:pb-16 text-center">
          <Eyebrow icon={<Compass className="size-3.5 text-sky2-300" />}>
            <span className="font-tc">STRATEGY ROOM · 求職戰情室</span>
          </Eyebrow>
          <h1
            className="font-extrabold mt-6 text-white text-[36px] md:text-[56px]"
            style={{ lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            <span className="font-tc">求職 </span>
            <span className="text-gradient-hero font-tc">戰情室</span>
          </h1>
          <p className="font-tc mt-4 mx-auto text-white/70 max-w-[720px] text-base md:text-[17px]">
            輸入 Offer 或當前職位，系統用真實的薪資百分位與前輩轉職數據幫你做決策。
          </p>
        </div>
      </section>

      <Container className="py-10 space-y-10">
        {/* ─── Offer 決策矩陣 ───────────────────────────── */}
        <section className="rounded-lg border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader
            icon={<Scale />}
            title="Offer 決策矩陣"
            subtitle="輸入兩份工作的條件並調整你的偏好權重，系統即時告訴你哪邊划算"
            action={
              <Button onClick={handleCalculate} variant="gradient" size="lg">
                <Scale className="size-4" /> 開始計算
              </Button>
            }
          />

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="absolute left-1/2 top-32 z-10 hidden size-12 -translate-x-1/2 items-center justify-center rounded-full border-4 border-card bg-foreground text-xs font-extrabold text-background shadow-md md:flex">
              VS
            </div>
            <OfferCard
              offer={offerA}
              update={updateOfferA}
              isWinner={calculated && winner === 'A'}
              accent="primary"
              score={scoreA}
              showScore={calculated}
            />
            <OfferCard
              offer={offerB}
              update={updateOfferB}
              isWinner={calculated && winner === 'B'}
              accent="emerald"
              score={scoreB}
              showScore={calculated}
            />
          </div>

          {/* 權重 slider 區 */}
          <div className="mt-8 rounded-(--radius-md) border border-border/60 bg-muted/30 p-5 md:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-foreground">
                你的偏好權重
              </h3>
              <Badge variant="primary" className="text-[10px]">即時重算</Badge>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <WeightSlider label="薪資總包" value={weights.salary} onChange={(v) => setWeights((w) => ({ ...w, salary: v }))} />
              <WeightSlider label="通勤時間" value={weights.commute} onChange={(v) => setWeights((w) => ({ ...w, commute: v }))} />
              <WeightSlider label="生活平衡" value={weights.wlb} onChange={(v) => setWeights((w) => ({ ...w, wlb: v }))} />
              <WeightSlider label="未來成長" value={weights.growth} onChange={(v) => setWeights((w) => ({ ...w, growth: v }))} />
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">
              權重會自動正規化（4 個加總不必等於 100）。例：把「薪資總包」拉到 100、其他歸 0，就只看年薪總包。
            </p>
          </div>

          {/* Winner Explainer */}
          {calculated && showExplainer && winner !== 'Tie' && (
            <WinnerExplainer
              id="winner-explainer"
              winner={winner}
              offerA={offerA}
              offerB={offerB}
              scoreA={scoreA}
              scoreB={scoreB}
            />
          )}
          {calculated && winner === 'Tie' && (
            <div className="mt-6 rounded-(--radius-md) border border-border/60 bg-muted p-5 text-center">
              <p className="text-sm font-bold text-foreground">兩個 Offer 加權後分數幾乎相同（差距 &lt; 0.5 分）</p>
              <p className="mt-1 text-xs text-muted-foreground">建議跟著感覺走，或試試調整偏好權重看哪邊重要性更高</p>
            </div>
          )}
        </section>

        {/* ─── 轉職路徑導航 ───────────────────────────── */}
        <CareerTransitionsSection initialJobTitle={user?.jobTitle ?? ''} />
      </Container>
    </main>
  );
}

// ─── OfferCard ───────────────────────────────────────────────────────────

function OfferCard({
  offer, update, isWinner, accent, score, showScore,
}: {
  offer: Offer;
  update: (patch: Partial<Offer>) => void;
  isWinner: boolean;
  accent: 'primary' | 'emerald';
  score: ScoreBreakdown;
  showScore: boolean;
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const winnerBorder = accent === 'primary' ? 'border-primary' : 'border-emerald-brand';
  const winnerBg = accent === 'primary' ? 'bg-primary/5' : 'bg-emerald-brand/5';

  return (
    <div
      className={cn(
        'rounded-lg border-2 p-5 transition-all md:p-6',
        isWinner ? `${winnerBorder} ${winnerBg} shadow-md scale-[1.01]` : 'border-border bg-muted/40'
      )}
    >
      <div className="mb-5 flex items-center justify-between gap-2">
        <input
          value={offer.name}
          onChange={(e) => update({ name: e.target.value })}
          className="w-full bg-transparent text-xl font-extrabold tracking-tight text-foreground outline-none placeholder:text-muted-foreground"
          placeholder="公司名稱"
        />
        {isWinner && (
          <Badge variant="hot" className="shrink-0 gap-1">
            <Trophy className="size-3" /> WINNER
          </Badge>
        )}
      </div>

      {showScore && (
        <div className="mb-4 flex items-baseline gap-2 rounded-(--radius) bg-foreground/5 px-3 py-2">
          <span className="text-xs font-bold text-muted-foreground">加權分數</span>
          <span className="text-lg font-extrabold tabular-nums text-foreground">{score.total.toFixed(1)}</span>
          <span className="ml-auto text-xs text-muted-foreground">
            年薪 ≈ {(score.yearTotalSalary / 10000).toFixed(1)} 萬
          </span>
        </div>
      )}

      <div className="space-y-4">
        <FieldRow label="職稱（用於拉百分位）">
          <Input
            value={offer.jobTitle}
            onChange={(e) => update({ jobTitle: e.target.value })}
            placeholder="例：軟體工程師"
          />
        </FieldRow>

        <FieldRow label="月薪 (NTD)">
          <Input
            type="number"
            value={offer.salary}
            onChange={(e) => update({ salary: Number(e.target.value) })}
            className="text-lg font-bold"
          />
          {offer.jobTitle && <PercentileChip jobTitle={offer.jobTitle} yourSalary={offer.salary} />}
        </FieldRow>

        <FieldRow label="單趟通勤 (分鐘)">
          <Input
            type="number"
            value={offer.commute}
            onChange={(e) => update({ commute: Number(e.target.value) })}
          />
          <CommuteEquivalence minutes={offer.commute} />
        </FieldRow>

        <div className="grid grid-cols-2 gap-3">
          <FieldRow label="生活平衡 (1-5)">
            <RatingSelect value={offer.wlb} onChange={(v) => update({ wlb: v })} />
          </FieldRow>
          <FieldRow label="未來成長 (1-5)">
            <RatingSelect value={offer.growth} onChange={(v) => update({ growth: v })} />
          </FieldRow>
        </div>

        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronDown className={cn('size-3 transition-transform', advancedOpen && 'rotate-180')} />
          進階條件（年終 / 股票 / 加班 / 特休 / 遠距）
        </button>

        {advancedOpen && (
          <div className="space-y-3 rounded-(--radius) border border-border/60 bg-card/40 p-3">
            <div className="grid grid-cols-2 gap-3">
              <FieldRow label="年終 (月數)">
                <Input
                  type="number" step="0.5"
                  value={offer.yearEndMonths}
                  onChange={(e) => update({ yearEndMonths: Number(e.target.value) })}
                />
              </FieldRow>
              <FieldRow label="股票/分紅 (年化, NTD)">
                <Input
                  type="number" step="10000"
                  value={offer.stockAnnual}
                  onChange={(e) => update({ stockAnnual: Number(e.target.value) })}
                />
              </FieldRow>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <FieldRow label="加班頻率 (1-5)">
                <RatingSelect value={offer.overtime} onChange={(v) => update({ overtime: v })} />
              </FieldRow>
              <FieldRow label="特休 (天)">
                <Input
                  type="number"
                  value={offer.annualLeave}
                  onChange={(e) => update({ annualLeave: Number(e.target.value) })}
                />
              </FieldRow>
              <FieldRow label="遠距 (%)">
                <Input
                  type="number"
                  min={0} max={100}
                  value={offer.remoteRatio}
                  onChange={(e) => update({ remoteRatio: Number(e.target.value) })}
                />
              </FieldRow>
            </div>
            <p className="text-[10px] text-muted-foreground">
              ※ 進階欄位中只有「年終」與「股票」會直接計入加權分數（影響年薪總包）；其餘僅供你自己參考。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function RatingSelect({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-11 w-full rounded-(--radius) border border-border bg-card px-3 text-sm font-medium outline-none focus:border-primary"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <option key={n} value={n}>{n} 分</option>
      ))}
    </select>
  );
}

// ─── PercentileChip ───────────────────────────────────────────────────────

function PercentileChip({ jobTitle, yourSalary }: { jobTitle: string; yourSalary: number }) {
  const [data, setData] = useState<PercentileData | null>(null);

  useEffect(() => {
    const term = jobTitle.trim();
    if (!term || yourSalary <= 0) {
      setData(null);
      return;
    }
    const handle = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/stats/salary-percentile?jobTitle=${encodeURIComponent(term)}&yourSalary=${yourSalary}`
        );
        if (!res.ok) return;
        const json: PercentileData = await res.json();
        setData(json);
      } catch {
        setData(null);
      }
    }, 500);
    return () => clearTimeout(handle);
  }, [jobTitle, yourSalary]);

  if (!data) return null;
  if (!data.sufficient) {
    return (
      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
        <AlertCircle className="size-3" /> 該職位樣本不足（{data.sampleSize} 筆）
      </p>
    );
  }
  const pct = data.yourPercentile != null ? Math.round(data.yourPercentile * 100) : null;
  return (
    <p className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-primary">
      <TrendingUp className="size-3" />
      {pct != null ? `P${pct}` : '—'} ／ P50 = {(data.p50! / 1000).toFixed(0)}k
      <span className="text-muted-foreground">（{data.sampleSize} 筆樣本）</span>
    </p>
  );
}

// ─── CommuteEquivalence ───────────────────────────────────────────────────

function CommuteEquivalence({ minutes }: { minutes: number }) {
  if (!minutes || minutes <= 0) return null;
  const monthlyCost = Math.round((minutes * TWD_PER_COMMUTE_MIN_PER_DAY) / 1000) * 1000;
  return (
    <p className="text-[11px] text-muted-foreground">
      ≈ 每月「時間成本」{monthlyCost.toLocaleString()} NTD
      <span className="ml-1 text-[10px]">（雙程 × 21.67 天 × 時薪 250）</span>
    </p>
  );
}

// ─── WeightSlider ─────────────────────────────────────────────────────────

function WeightSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <Label className="text-xs font-bold text-foreground">{label}</Label>
        <span className="text-xs font-extrabold tabular-nums text-primary">{value}</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full appearance-none rounded-full bg-muted accent-primary"
      />
    </div>
  );
}

// ─── WinnerExplainer ──────────────────────────────────────────────────────

function WinnerExplainer({
  id, winner, offerA, offerB, scoreA, scoreB,
}: {
  id: string;
  winner: 'A' | 'B';
  offerA: Offer;
  offerB: Offer;
  scoreA: ScoreBreakdown;
  scoreB: ScoreBreakdown;
}) {
  const winnerOffer = winner === 'A' ? offerA : offerB;
  const loserOffer = winner === 'A' ? offerB : offerA;
  const winnerScore = winner === 'A' ? scoreA : scoreB;
  const loserScore = winner === 'A' ? scoreB : scoreA;
  const diff = winnerScore.total - loserScore.total;

  const components: { label: string; winnerVal: number; loserVal: number; delta: number; raw: string }[] = [
    {
      label: '薪資總包',
      winnerVal: winnerScore.components.salary,
      loserVal: loserScore.components.salary,
      delta: winnerScore.components.salary - loserScore.components.salary,
      raw: `年薪 ${(winnerScore.yearTotalSalary / 10000).toFixed(1)} 萬 vs ${(loserScore.yearTotalSalary / 10000).toFixed(1)} 萬`,
    },
    {
      label: '通勤時間',
      winnerVal: winnerScore.components.commute,
      loserVal: loserScore.components.commute,
      delta: winnerScore.components.commute - loserScore.components.commute,
      raw: `${winnerOffer.commute} 分 vs ${loserOffer.commute} 分`,
    },
    {
      label: '生活平衡',
      winnerVal: winnerScore.components.wlb,
      loserVal: loserScore.components.wlb,
      delta: winnerScore.components.wlb - loserScore.components.wlb,
      raw: `${winnerOffer.wlb} 分 vs ${loserOffer.wlb} 分`,
    },
    {
      label: '未來成長',
      winnerVal: winnerScore.components.growth,
      loserVal: loserScore.components.growth,
      delta: winnerScore.components.growth - loserScore.components.growth,
      raw: `${winnerOffer.growth} 分 vs ${loserOffer.growth} 分`,
    },
  ].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  return (
    <div id={id} className="mt-6 overflow-hidden rounded-lg border border-primary/30 bg-primary/5">
      <div className="bg-primary/10 px-5 py-3">
        <p className="text-sm font-extrabold text-foreground">
          {winnerOffer.name || (winner === 'A' ? '公司 A' : '公司 B')} 領先{' '}
          <span className="text-primary">{diff.toFixed(1)}</span> 分
        </p>
      </div>
      <ul className="divide-y divide-border/40">
        {components.map((c) => (
          <li key={c.label} className="flex items-center gap-3 px-5 py-3 text-xs">
            <span className={cn('w-5 text-center font-bold', c.delta > 0 ? 'text-emerald-brand' : c.delta < 0 ? 'text-coral' : 'text-muted-foreground')}>
              {c.delta > 0 ? '✓' : c.delta < 0 ? '✗' : '—'}
            </span>
            <span className="w-20 font-bold text-foreground">{c.label}</span>
            <span className="flex-1 text-muted-foreground">{c.raw}</span>
            <span className={cn('font-extrabold tabular-nums', c.delta > 0 ? 'text-emerald-brand' : c.delta < 0 ? 'text-coral' : 'text-muted-foreground')}>
              {c.delta > 0 ? '+' : ''}{c.delta.toFixed(1)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── CareerTransitionsSection ─────────────────────────────────────────────

function CareerTransitionsSection({ initialJobTitle }: { initialJobTitle: string }) {
  const [jobTitle, setJobTitle] = useState(initialJobTitle);
  const [inputValue, setInputValue] = useState(initialJobTitle);
  const [data, setData] = useState<CareerTransitionsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialJobTitle && !jobTitle) {
      setJobTitle(initialJobTitle);
      setInputValue(initialJobTitle);
    }
  }, [initialJobTitle, jobTitle]);

  useEffect(() => {
    if (!jobTitle.trim()) {
      setData(null);
      return;
    }
    setLoading(true);
    void (async () => {
      try {
        const res = await fetch(`/api/stats/career-transitions?fromJobTitle=${encodeURIComponent(jobTitle)}`);
        if (!res.ok) {
          setData(null);
          return;
        }
        const json: CareerTransitionsData = await res.json();
        setData(json);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [jobTitle]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setJobTitle(inputValue.trim());
  };

  return (
    <section className="rounded-lg border border-border/60 bg-card p-6 md:p-8">
      <SectionHeader
        icon={<Map />}
        title="轉職路徑導航"
        subtitle={jobTitle ? `從「${jobTitle}」出發，前輩們後來都去了哪裡` : '輸入你的起點職位，看看大家的轉職方向'}
      />

      <form onSubmit={submit} className="mb-6 flex items-end gap-2">
        <div className="flex-1">
          <Label htmlFor="from-job-title" className="mb-2 block text-xs uppercase tracking-wider text-muted-foreground">
            <Briefcase className="mr-1 inline size-3" /> 起點職位
          </Label>
          <Input
            id="from-job-title"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="例：軟體工程師"
          />
        </div>
        <Button type="submit" variant="default" size="lg">查詢</Button>
      </form>

      {!jobTitle && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">熱門起點：</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR_JOB_TITLES.map((t) => (
              <button
                key={t} type="button"
                onClick={() => { setInputValue(t); setJobTitle(t); }}
                className="rounded-full border border-border bg-muted px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:border-primary/60 hover:text-primary"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <p className="py-8 text-center text-sm text-muted-foreground">載入中...</p>}

      {!loading && data && !data.sufficient && (
        <div className="rounded-(--radius-md) border border-amber-brand/30 bg-amber-brand/5 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-brand" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">
                資料不足：目前「{jobTitle}」的轉職紀錄僅 {data.sampleSize} 筆
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                我們不會用編造的數字誤導你。若你曾從這個職位轉換到別的角色，
                <a href="/create-post" className="ml-1 font-bold text-primary hover:underline">
                  貢獻一筆心得
                </a>
                ，可幫助後人也解鎖更精準的分析。
              </p>
            </div>
          </div>
        </div>
      )}

      {!loading && data && data.sufficient && (
        <div>
          <p className="mb-4 text-xs text-muted-foreground">
            基於 <span className="font-bold text-foreground">{data.sampleSize}</span> 筆真實轉職紀錄
          </p>
          <div className="relative space-y-4 border-l-2 border-dashed border-border pl-8">
            {data.transitions.map((t) => (
              <div key={t.target} className="group relative">
                <div className="absolute -left-10.5 top-1/2 size-5 -translate-y-1/2 rounded-full border-4 border-card bg-primary/40 transition-all group-hover:scale-125 group-hover:bg-primary" />
                <div className="flex flex-col justify-between gap-3 rounded-(--radius-md) border border-border/60 bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center">
                  <div>
                    <h4 className="mb-1 text-base font-extrabold text-foreground">{t.target}</h4>
                    <p className="text-sm text-muted-foreground">
                      P50 月薪：
                      <span className="ml-1 font-bold text-primary">
                        {t.p50Salary ? `${(t.p50Salary / 1000).toFixed(0)}k` : '—'}
                      </span>
                      <span className="ml-3 text-[11px]">基於 {t.sampleSize} 筆樣本</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-extrabold text-foreground/30 transition-colors group-hover:text-primary tabular-nums">
                        {t.percent}%
                      </p>
                      <p className="text-[10px] text-muted-foreground">轉換率</p>
                    </div>
                    <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-muted sm:block">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-primary to-coral transition-[width] duration-700"
                        style={{ width: `${t.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ChevronRight className="size-3" />
            為保護隱私，單一目標職位需 ≥ 3 人才會顯示。
          </p>
        </div>
      )}
    </section>
  );
}

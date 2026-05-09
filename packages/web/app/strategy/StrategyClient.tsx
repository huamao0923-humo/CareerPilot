'use client';

import { useState } from 'react';
import { Scale, Map, Lightbulb, Trophy, ChevronRight, Compass } from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const CAREER_PATHS: Record<
  string,
  { target: string; percent: number; avgSalary: string; difficulty: '低' | '中' | '高' }[]
> = {
  行政專員: [
    { target: '人資專員 (HR)', percent: 45, avgSalary: '42k', difficulty: '中' },
    { target: '專案助理 (PM Assistant)', percent: 25, avgSalary: '45k', difficulty: '中' },
    { target: '業務助理', percent: 20, avgSalary: '40k', difficulty: '低' },
    { target: '採購人員', percent: 10, avgSalary: '43k', difficulty: '高' },
  ],
  軟體工程師: [
    { target: '資深工程師', percent: 60, avgSalary: '95k', difficulty: '中' },
    { target: '系統架構師 (Architect)', percent: 15, avgSalary: '120k', difficulty: '高' },
    { target: '工程經理 (EM)', percent: 10, avgSalary: '110k', difficulty: '高' },
    { target: '技術專案經理 (TPM)', percent: 15, avgSalary: '85k', difficulty: '中' },
  ],
  行銷專員: [
    { target: '數位行銷經理', percent: 40, avgSalary: '65k', difficulty: '高' },
    { target: '品牌公關', percent: 30, avgSalary: '55k', difficulty: '中' },
    { target: '產品行銷 (PMM)', percent: 20, avgSalary: '70k', difficulty: '高' },
    { target: '內容經營', percent: 10, avgSalary: '48k', difficulty: '低' },
  ],
  業務人員: [
    { target: '資深業務', percent: 50, avgSalary: '80k+', difficulty: '中' },
    { target: '業務經理 (BD)', percent: 30, avgSalary: '100k', difficulty: '高' },
    { target: '客戶成功經理 (CSM)', percent: 20, avgSalary: '55k', difficulty: '中' },
  ],
};

interface Offer {
  name: string;
  salary: number;
  commute: number;
  wlb: number;
  growth: number;
}

const DIFFICULTY_TONE: Record<'低' | '中' | '高', 'emerald' | 'amber' | 'coral'> = {
  低: 'emerald',
  中: 'amber',
  高: 'coral',
};

export default function StrategyClient() {
  const [offerA, setOfferA] = useState<Offer>({ name: '公司 A', salary: 45000, commute: 40, wlb: 3, growth: 3 });
  const [offerB, setOfferB] = useState<Offer>({ name: '公司 B', salary: 52000, commute: 60, wlb: 2, growth: 4 });
  const [winner, setWinner] = useState<'A' | 'B' | 'Tie' | null>(null);
  const [selectedRole, setSelectedRole] = useState('行政專員');

  const calculateWinner = () => {
    const score = (o: Offer) => (o.salary / 1000) * 1.5 - o.commute / 5 + o.wlb * 5 + o.growth * 5;
    const scoreA = score(offerA);
    const scoreB = score(offerB);
    if (scoreA > scoreB) setWinner('A');
    else if (scoreB > scoreA) setWinner('B');
    else setWinner('Tie');
  };

  return (
    <main className="min-h-screen pb-20">
      <PageHero
        variant="inner"
        eyebrow={<><Compass className="size-3.5" /> STRATEGY ROOM</>}
        title={<>求職<span className="text-gradient-brand">戰情室</span></>}
        subtitle="不僅幫你比較眼前的 Offer，更用大數據預測未來路徑。理性決策，感性生活。"
      />

      <Container className="py-10 space-y-10">
        {/* Offer 決策矩陣 */}
        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader
            icon={<Scale />}
            title="Offer 決策矩陣"
            subtitle="輸入兩份工作的條件，系統透過加權演算法幫你算出 CP 值"
            action={
              <Button onClick={calculateWinner} variant="gradient" size="lg">
                <Scale className="size-4" /> 開始計算
              </Button>
            }
          />

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="absolute left-1/2 top-1/2 z-10 hidden size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-card bg-foreground text-xs font-extrabold text-background shadow-md md:flex">
              VS
            </div>
            <OfferCard offer={offerA} setOffer={setOfferA} winner={winner === 'A'} accent="primary" />
            <OfferCard offer={offerB} setOffer={setOfferB} winner={winner === 'B'} accent="emerald" />
          </div>

          {winner === 'Tie' && (
            <p className="mt-6 text-center text-sm font-bold text-muted-foreground">
              兩個 Offer 分數一樣，看你心動哪個
            </p>
          )}
        </section>

        {/* 職涯路徑 */}
        <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 md:p-8">
          <SectionHeader
            icon={<Map />}
            title="轉職路徑導航"
            subtitle={`迷惘了嗎？看看別人從「${selectedRole}」出發，後來都去了哪裡`}
          />

          <div className="flex flex-col gap-8 md:flex-row md:gap-10">
            <div className="w-full md:w-1/3">
              <Label className="mb-3 block text-xs uppercase tracking-wider text-muted-foreground">
                1. 選擇你的目前起點
              </Label>
              <div className="flex flex-col gap-2">
                {Object.keys(CAREER_PATHS).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      'flex items-center justify-between rounded-[var(--radius)] px-4 py-3 text-sm font-bold transition-all',
                      selectedRole === role
                        ? 'bg-primary text-primary-foreground shadow-glow-primary'
                        : 'bg-muted text-foreground/80 hover:bg-muted hover:text-foreground'
                    )}
                  >
                    {role}
                    {selectedRole === role && <ChevronRight className="size-4" />}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex items-start gap-2 rounded-[var(--radius)] border border-amber-brand/30 bg-amber-brand/5 p-4">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-brand" />
                <p className="text-xs font-medium leading-relaxed text-amber-brand/90">
                  此數據來自模擬大數據分析，僅供參考。
                </p>
              </div>
            </div>

            <div className="w-full md:w-2/3">
              <Label className="mb-3 block text-xs uppercase tracking-wider text-muted-foreground">
                2. 未來可能的發展路徑
              </Label>
              <div className="relative space-y-6 border-l-2 border-dashed border-border pl-8">
                {CAREER_PATHS[selectedRole].map((path, idx) => (
                  <div key={idx} className="group relative">
                    <div className="absolute -left-[42px] top-1/2 size-5 -translate-y-1/2 rounded-full border-4 border-card bg-primary/40 transition-all group-hover:scale-125 group-hover:bg-primary" />
                    <div className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-border/60 bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md sm:flex-row sm:items-center">
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <h4 className="text-base font-extrabold text-foreground">{path.target}</h4>
                          <Badge variant={DIFFICULTY_TONE[path.difficulty]}>難度: {path.difficulty}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          平均年薪預估：
                          <span className="ml-1 font-bold text-primary">{path.avgSalary}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-extrabold text-foreground/30 transition-colors group-hover:text-primary tabular-nums">
                            {path.percent}%
                          </p>
                          <p className="text-[10px] text-muted-foreground">轉換率</p>
                        </div>
                        <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-muted sm:block">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-coral transition-[width] duration-700"
                            style={{ width: `${path.percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}

function OfferCard({
  offer,
  setOffer,
  winner,
  accent,
}: {
  offer: Offer;
  setOffer: (o: Offer) => void;
  winner: boolean;
  accent: 'primary' | 'emerald';
}) {
  const winnerBorder = accent === 'primary' ? 'border-primary' : 'border-emerald-brand';
  const winnerBg = accent === 'primary' ? 'bg-primary/5' : 'bg-emerald-brand/5';

  return (
    <div
      className={cn(
        'rounded-[var(--radius-lg)] border-2 p-5 transition-all md:p-6',
        winner ? `${winnerBorder} ${winnerBg} shadow-md scale-[1.01]` : 'border-border bg-muted/40'
      )}
    >
      <div className="mb-5 flex items-center justify-between">
        <input
          value={offer.name}
          onChange={(e) => setOffer({ ...offer, name: e.target.value })}
          className="w-full bg-transparent text-xl font-extrabold tracking-tight text-foreground outline-none placeholder:text-muted-foreground"
          placeholder="公司名稱"
        />
        {winner && (
          <Badge variant="hot" className="ml-2 gap-1">
            <Trophy className="size-3" /> WINNER
          </Badge>
        )}
      </div>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">月薪 (NTD)</Label>
          <Input
            type="number"
            value={offer.salary}
            onChange={(e) => setOffer({ ...offer, salary: Number(e.target.value) })}
            className="text-lg font-bold"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">單趟通勤 (分鐘)</Label>
          <Input
            type="number"
            value={offer.commute}
            onChange={(e) => setOffer({ ...offer, commute: Number(e.target.value) })}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">生活平衡 (1-5)</Label>
            <select
              value={offer.wlb}
              onChange={(e) => setOffer({ ...offer, wlb: Number(e.target.value) })}
              className="h-11 w-full rounded-[var(--radius)] border border-border bg-card px-4 text-sm font-medium outline-none focus:border-primary"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} 分
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">未來成長 (1-5)</Label>
            <select
              value={offer.growth}
              onChange={(e) => setOffer({ ...offer, growth: Number(e.target.value) })}
              className="h-11 w-full rounded-[var(--radius)] border border-border bg-card px-4 text-sm font-medium outline-none focus:border-primary"
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} 分
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

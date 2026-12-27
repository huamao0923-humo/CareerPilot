import Link from 'next/link';
import { Hourglass } from 'lucide-react';
import type { CompanyDetail, CompanyProgress, ProgressPhase, ProgressStats as Stats } from '@careerpilot/shared';
import { InviteLink } from '@/components/blocks/InviteLink';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import {
  PROGRESS_OUTCOME_LABEL,
  PROGRESS_PHASE_LABEL,
  SALARY_TIMING_LABEL,
  SAMPLE_BAND_LABEL,
  STATS_WAIT_LABEL,
} from '@/lib/progress';

const PHASES: ProgressPhase[] = ['APPLICATION', 'INTERVIEW'];

/** 進度回報的統計。未達門檻只說人數還不夠，不透露目前幾人、還差幾人。 */
export async function ProgressStats({ company: { id } }: { company: CompanyDetail }) {
  const progress = await getForVisitor<CompanyProgress>(`/companies/${id}/progress`);
  if (!progress) throw new Error(`讀不到 /companies/${id}/progress`);
  const { company, roles, industry, salaryTiming } = progress;
  const newProgressHref = `/progress/new?company=${id}`;
  const hasShares = [...company, ...roles.map(({ stats }) => stats), ...(industry?.stats ?? [])].some(
    ({ waitShares, outcomeShares }) => waitShares || outcomeShares,
  );

  const comparisons = (
    <>
      {roles.length > 0 && (
        <Group title="這家公司的各職務，測驗或面試後">
          {roles.map(({ role, stats }) => (
            <PhaseCard key={role.slug} title={role.name} stats={stats} />
          ))}
        </Group>
      )}
      {industry && (
        <Group title={`同產業的公司：${industry.name}`}>
          {industry.stats.length > 0 ? (
            industry.stats.map((stats) => (
              <PhaseCard key={stats.phase} title={PROGRESS_PHASE_LABEL[stats.phase]} stats={stats} />
            ))
          ) : (
            <p className="text-sm text-muted-foreground">人數還不夠，暫時沒有統計。</p>
          )}
        </Group>
      )}
    </>
  );

  return (
    <section>
      <SectionHeader
        title="多久會有消息"
        description="網友回報，不是公司的正式時程；不含還在等的人。"
        action={
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href={newProgressHref}>回報我的進度</Link>
            </Button>
            <InviteLink path={newProgressHref} label="複製回報連結" />
          </div>
        }
      />
      <div className="space-y-8">
        <Group title="這家公司">
          {company.length > 0 ? (
            PHASES.map((phase) => (
              <PhaseCard
                key={phase}
                title={PROGRESS_PHASE_LABEL[phase]}
                stats={company.find((stats) => stats.phase === phase)}
              />
            ))
          ) : (
            <div className="flex gap-3 rounded-[var(--radius-lg)] border border-dashed border-input bg-card p-5 md:col-span-2">
              <Hourglass aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div>
                <p className="font-semibold">人數還不夠</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  回報的人夠多才會顯示統計，避免認出是誰。
                </p>
              </div>
            </div>
          )}
        </Group>
        {salaryTiming && (
          <Group title="這家公司在哪一關才說薪資">
            <div className="rounded-[var(--radius-lg)] border bg-card p-5 md:col-span-2">
              <Shares
                title={`${SAMPLE_BAND_LABEL[salaryTiming.sample]}回答`}
                rows={salaryTiming.shares.map(({ timing, percent }) => [SALARY_TIMING_LABEL[timing], percent])}
              />
            </div>
          </Group>
        )}
        {/* 這家公司自己的統計出來後，其他比較收起來，頁面才不會太長 */}
        {company.length > 0 && (roles.length > 0 || industry) ? (
          <details>
            <summary className="w-fit cursor-pointer py-1 text-sm font-semibold text-primary">
              再看{[roles.length > 0 && '各職務', industry && '同產業'].filter(Boolean).join('與')}的統計
            </summary>
            <div className="mt-5 space-y-8">{comparisons}</div>
          </details>
        ) : (
          comparisons
        )}
        {(hasShares || salaryTiming) && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            比例四捨五入到 10%，加起來不一定剛好 100%。每人只算最近一筆有結果的回報。
          </p>
        )}
      </div>
    </section>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-bold break-words">{title}</h3>
      <div className="mt-3 grid items-start gap-4 md:grid-cols-2">{children}</div>
    </div>
  );
}

function PhaseCard({ title, stats }: { title: string; stats: Stats | undefined }) {
  return (
    <div className="min-w-0 rounded-[var(--radius-lg)] border bg-card p-5">
      <h4 className="text-sm font-semibold text-muted-foreground">{title}</h4>
      {stats ? (
        <>
          <p className="mt-2 text-2xl font-extrabold tracking-tight tabular-nums text-heading">
            {STATS_WAIT_LABEL[stats.typicalWait]}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            等待時間的中位數，{SAMPLE_BAND_LABEL[stats.sample]}回報了結果
          </p>
          {stats.waitShares && (
            <Shares
              title="等了多久"
              rows={stats.waitShares.map(({ band, percent }) => [STATS_WAIT_LABEL[band], percent])}
            />
          )}
          {stats.outcomeShares && (
            <Shares
              title="結果"
              rows={stats.outcomeShares.map(({ outcome, percent }) => [PROGRESS_OUTCOME_LABEL[outcome], percent])}
            />
          )}
        </>
      ) : (
        <p className="mt-2 font-semibold">人數還不夠</p>
      )}
    </div>
  );
}

/** 每一列都寫出名稱與百分比，長條只是輔助，不靠顏色分辨。 */
export function Shares({ title, rows }: { title: string; rows: Array<[label: string, percent: number]> }) {
  return (
    <div className="mt-5 first:mt-0">
      <p className="text-sm font-semibold">{title}</p>
      <ul className="mt-2 space-y-2.5 text-sm">
        {rows.map(([label, percent]) => (
          <li key={label}>
            <span className="flex justify-between gap-3">
              <span>{label}</span>
              <span className="shrink-0 font-semibold tabular-nums">約 {percent}%</span>
            </span>
            <span aria-hidden className="mt-1 block h-2 rounded-full bg-muted">
              <span className="block h-full rounded-full bg-[var(--map-3)]" style={{ width: `${percent}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Check, ChevronDown, ClipboardList, Clock3, Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MyProgress, ProgressOutcome } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FormError } from '@/components/blocks/FormError';
import { ResendVerification } from '@/components/profile/ResendVerification';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatDate, formatMonth } from '@/lib/format';
import { companyHref } from '@/lib/halls';
import {
  daysWaiting,
  describeStatsStatus,
  draftFromProgress,
  groupProgress,
  timelineOrder,
  PROGRESS_OUTCOME_LABEL,
  PROGRESS_STAGE_LABEL,
  SALARY_TIMING_LABEL,
  WAIT_BAND_LABEL,
} from '@/lib/progress';
import { buildHref } from '@/lib/search-params';
import { ProgressForm } from './ProgressForm';

const OUTCOMES = Object.keys(PROGRESS_OUTCOME_LABEL) as ProgressOutcome[];

interface ProgressListProps {
  initial: MyProgress[];
  /** 台灣今天的日期 */
  today: string;
  emailVerified: boolean;
}

export function ProgressList({ initial, today, emailVerified }: ProgressListProps) {
  const [reports, setReports] = useState(initial);
  const heading = useRef<HTMLHeadingElement>(null);

  // 按下的按鈕可能隨之消失，先更新畫面再把焦點移到標題，鍵盤使用者才不會回到頁首
  const apply = (next: (current: MyProgress[]) => MyProgress[], message: string) => {
    flushSync(() => setReports(next));
    heading.current?.focus();
    toast.success(message);
  };

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 ref={heading} tabIndex={-1} className="text-xl font-bold tracking-tight md:text-2xl">
          應徵紀錄 <span className="tabular-nums">{reports.length}</span> 筆
        </h2>
        <Button asChild size="sm">
          <Link href="/progress/new">
            <Plus /> 新增紀錄
          </Link>
        </Button>
      </div>

      {!emailVerified && reports.some(({ statsStatus }) => statsStatus === 'UNVERIFIED') && (
        <div className="mb-5 space-y-3 rounded-[var(--radius-lg)] border bg-card p-5">
          <p className="text-sm leading-relaxed">
            <strong>你的 Email 還沒驗證。</strong>
            有紀錄同意計入統計，要先驗證才會送審核；紀錄本身照常可以使用。
          </p>
          <ResendVerification />
        </div>
      )}

      {reports.length === 0 ? (
        <EmptyState
          icon={<ClipboardList />}
          title="還沒有應徵紀錄"
          description="投了履歷或面試完，記下公司和日期，這裡會幫你算已經等了幾天。"
        />
      ) : (
        <ul className="space-y-4">
          {groupProgress(reports).map((group) => (
            <ProgressGroup
              key={`${group[0].company.id}/${group[0].role.slug}`}
              group={group}
              today={today}
              emailVerified={emailVerified}
              onUpdated={(updated) =>
                apply((current) => [updated, ...current.filter(({ id }) => id !== updated.id)], '已更新紀錄')
              }
              onDeleted={(deleted) => apply((current) => current.filter(({ id }) => id !== deleted), '已刪除紀錄')}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

interface RowHandlers {
  today: string;
  emailVerified: boolean;
  onUpdated: (report: MyProgress) => void;
  onDeleted: (id: number) => void;
}

function ProgressGroup({ group, ...handlers }: RowHandlers & { group: MyProgress[] }) {
  const { company, isNewCompany, role } = group[0];
  const stages = timelineOrder(group);
  // 以最後新增的一關判斷，之後再修改前面的關卡也不會重複詢問
  const lastStage = group.reduce((a, b) => (b.id > a.id ? b : a));
  return (
    <li className="rounded-[var(--radius-lg)] border bg-card p-5">
      <h3 className="break-words font-bold">
        {isNewCompany ? (
          company.name
        ) : (
          <Link href={companyHref(company.id, 'interview')} className="underline-offset-4 hover:underline">
            {company.name}
          </Link>
        )}
      </h3>
      <p className="mt-0.5 text-sm text-muted-foreground">{role.name}</p>
      {lastStage.outcome === 'ADVANCED' && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] bg-accent px-4 py-3 text-sm">
          <p>進下一關了，要接著記下一關嗎？</p>
          <Button asChild size="sm">
            <Link href={buildHref('/progress/new', { company: company.id, role: role.slug })}>記下一關</Link>
          </Button>
        </div>
      )}
      <ol className="stage-list mt-5 border-t" aria-label="應徵時間軸">
        {stages.map((report) => (
          <ProgressRow key={report.id} report={report} {...handlers} />
        ))}
      </ol>
    </li>
  );
}

function ProgressRow({ report, today, emailVerified, onUpdated, onDeleted }: RowHandlers & { report: MyProgress }) {
  const { stage, outcome, month, waitingSince, waitBand, salaryTiming } = report;
  const days = waitingSince && daysWaiting(waitingSince, today);
  const edit = { report, today, emailVerified, onUpdated };
  return (
    <li className="stage-item" data-outcome={outcome}>
      <details open={outcome === 'WAITING' || undefined}>
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 py-3">
          <span className="stage-mark" aria-hidden>
            {outcome === 'WAITING' ? (
              <Clock3 size={16} />
            ) : outcome === 'ADVANCED' || outcome === 'OFFER' ? (
              <Check size={16} />
            ) : (
              <span className="size-2 rounded-full bg-current" />
            )}
          </span>
          <span className="stage-name font-bold text-heading">{PROGRESS_STAGE_LABEL[stage]}</span>
          <Badge variant={outcome === 'WAITING' ? 'accent' : 'secondary'}>{PROGRESS_OUTCOME_LABEL[outcome]}</Badge>
          <span className="stage-date ml-auto text-sm tabular-nums text-muted-foreground">{formatMonth(month)}</span>
          <ChevronDown className="stage-chevron" aria-hidden size={16} />
        </summary>
        <div className="stage-details">
          {waitingSince ? (
            <p className="mt-2 tabular-nums">
              <span className="text-lg font-bold">{days === 0 ? '今天開始等' : `已等 ${days} 天`}</span>
              <span className="ml-2 text-sm text-muted-foreground">從 {formatDate(waitingSince)} 起</span>
            </p>
          ) : (
            <p className="mt-2 text-sm tabular-nums text-muted-foreground">
              {waitBand ? `${WAIT_BAND_LABEL[waitBand]}收到結果` : PROGRESS_OUTCOME_LABEL[outcome]}
            </p>
          )}
          {salaryTiming && (
            <p className="mt-1 text-sm text-muted-foreground">公司說薪資的時機：{SALARY_TIMING_LABEL[salaryTiming]}</p>
          )}
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{describeStatsStatus(report)}。</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {outcome === 'WAITING' && <EditProgress {...edit} resultOnly />}
            <EditProgress {...edit} />
            <DeleteProgress report={report} onDeleted={() => onDeleted(report.id)} />
          </div>
        </div>
      </details>
    </li>
  );
}

interface EditProgressProps extends Omit<RowHandlers, 'onDeleted'> {
  report: MyProgress;
  /** 「有結果了」：不預選結果，月份已帶好 */
  resultOnly?: boolean;
}

function EditProgress({ report, today, emailVerified, onUpdated, resultOnly = false }: EditProgressProps) {
  const [open, setOpen] = useState(false);
  const { company, role, stage, waitingSince } = report;
  const draft = draftFromProgress(report);
  const waitedOver30 = !waitingSince || daysWaiting(waitingSince, today) > 30;
  const outcomes = OUTCOMES.filter(
    (outcome) => (outcome !== 'WAITING' || !resultOnly) && (outcome !== 'NO_REPLY' || waitedOver30)
  );
  const label = resultOnly ? '有結果了' : '修改';
  const subject = `${company.name}，${role.name}，${PROGRESS_STAGE_LABEL[stage]}`;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={resultOnly ? 'default' : 'outline'} aria-label={`${label}：${subject}`}>
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{resultOnly ? '這一關的結果' : '修改紀錄'}</DialogTitle>
          <DialogDescription>
            {subject}。
            {resultOnly
              ? '月份已依你填的日期帶好，不對的話可以改。等待時間請選實際收到結果時等了多久。'
              : '公司、職務或關卡選錯時，請刪除後重新記一筆。'}
          </DialogDescription>
        </DialogHeader>
        <ProgressForm
          initial={resultOnly ? { ...draft, outcome: '' } : draft}
          today={today}
          outcomes={outcomes}
          emailVerified={emailVerified}
          submitLabel="儲存"
          returnTo={() => '/progress'}
          onSave={async (input) => {
            const updated = await api.updateProgress(report.id, input);
            setOpen(false);
            onUpdated(updated);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function DeleteProgress({ report, onDeleted }: { report: MyProgress; onDeleted: () => void }) {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const subject = `${report.company.name}，${report.role.name}，${PROGRESS_STAGE_LABEL[report.stage]}`;

  const handleDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await api.deleteProgress(report.id);
      onDeleted();
    } catch (cause) {
      setError(readableError(cause));
      setDeleting(false);
    }
  };

  return (
    <Dialog onOpenChange={() => setError('')}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive" aria-label={`刪除紀錄：${subject}`}>
          <Trash2 /> 刪除
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>刪除這筆紀錄？</DialogTitle>
          <DialogDescription>{subject}。刪除後無法復原；如果已計入統計，也會從統計中移除。</DialogDescription>
        </DialogHeader>
        <FormError message={error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting && <Loader2 className="animate-spin" />} 刪除紀錄
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

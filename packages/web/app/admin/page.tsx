import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type {
  AdminEditorialItem,
  AdminProgress,
  AdminQaPost,
  AdminReport,
  AdminSubmission,
  AdminWorkplace,
  Me,
  Paginated,
} from '@careerpilot/shared';
import { EDITORIAL_KIND_LABEL, EDITORIAL_STATUS_LABEL, type EditorialKind } from '@/components/admin/editorial-labels';
import { ProgressTable } from '@/components/admin/ProgressTable';
import { EditorialQueue, QaQueue, ReportQueue, SubmissionQueue } from '@/components/admin/queues';
import { WorkplaceTable } from '@/components/admin/WorkplaceTable';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Pagination } from '@/components/blocks/Pagination';
import { Button } from '@/components/ui/button';
import { getForMember } from '@/lib/backend';
import { SUBMISSION_STATUS_LABEL } from '@/lib/labels';
import { buildHref, choiceParam, pageParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '審核台', robots: { index: false } };

const SUBMISSION_VIEWS = ['PENDING', 'PUBLISHED', 'HIDDEN', 'REJECTED', 'ALL'] as const;
const REPORT_VIEWS = ['OPEN', 'RESOLVED'] as const;
const REPORT_VIEW_LABEL = { OPEN: '待處理檢舉', RESOLVED: '已結案檢舉' };
const EDITORIAL_VIEWS = ['PENDING', 'PUBLISHED', 'WITHDRAWN'] as const;
const EDITORIAL_KINDS = Object.keys(EDITORIAL_KIND_LABEL) as EditorialKind[];
const QA_VIEWS = ['PENDING', 'PUBLISHED', 'HIDDEN', 'REJECTED'] as const;
const PROGRESS_VIEWS = ['PENDING', 'INCLUDED', 'EXCLUDED'] as const;
const PROGRESS_VIEW_LABEL = { PENDING: '待審進度回報', INCLUDED: '已計入回報', EXCLUDED: '不計入回報' };
const WORKPLACE_VIEW_LABEL = { PENDING: '待審工作體驗', INCLUDED: '已計入體驗', EXCLUDED: '不計入體驗' };

/** 網址一次只帶一種清單；都沒有時看待審核投稿。kind 只用在 editorial */
export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const me = await getForMember<Me>('/me', '/admin');
  if (me?.role !== 'MODERATOR') notFound();

  const params = await searchParams;
  const page = pageParam(params.page);
  const reports = choiceParam(params.reports, REPORT_VIEWS);
  const editorial = choiceParam(params.editorial, EDITORIAL_VIEWS);
  const kind = choiceParam(params.kind, EDITORIAL_KINDS);
  const qa = choiceParam(params.qa, QA_VIEWS);
  const progress = choiceParam(params.progress, PROGRESS_VIEWS);
  const workplace = choiceParam(params.workplace, PROGRESS_VIEWS);
  const submissions = !reports && !editorial && !qa && !progress && !workplace;
  const status = choiceParam(params.status, SUBMISSION_VIEWS) ?? 'PENDING';

  return (
    <>
      <PageHeader scene="admin" label="內容管理" title="審核台" />
      <Container className="py-6">
        <nav aria-label="審核清單" className="mb-5 flex flex-wrap gap-x-1 gap-y-2 rounded-2xl border bg-card p-3 text-sm shadow-sm">
          {SUBMISSION_VIEWS.map((view) => (
            <ViewLink key={view} href={buildHref('/admin', { status: view })} active={submissions && status === view}>
              {view === 'ALL' ? '全部投稿' : SUBMISSION_STATUS_LABEL[view]}
            </ViewLink>
          ))}
          <span aria-hidden className="mx-2 hidden w-px self-stretch bg-border xl:block" />
          {REPORT_VIEWS.map((view) => (
            <ViewLink key={view} href={buildHref('/admin', { reports: view })} active={reports === view}>
              {REPORT_VIEW_LABEL[view]}
            </ViewLink>
          ))}
          <span aria-hidden className="mx-2 hidden w-px self-stretch bg-border xl:block" />
          {EDITORIAL_VIEWS.map((view) => (
            <ViewLink
              key={view}
              href={buildHref('/admin', { editorial: view, kind: editorial && kind })}
              active={!reports && editorial === view}
            >
              {EDITORIAL_STATUS_LABEL[view]}編輯內容
            </ViewLink>
          ))}
          <span aria-hidden className="mx-2 hidden w-px self-stretch bg-border xl:block" />
          {QA_VIEWS.map((view) => (
            <ViewLink key={view} href={buildHref('/admin', { qa: view })} active={qa === view}>
              {SUBMISSION_STATUS_LABEL[view]}問答
            </ViewLink>
          ))}
          <span aria-hidden className="mx-2 hidden w-px self-stretch bg-border xl:block" />
          {PROGRESS_VIEWS.map((view) => (
            <ViewLink key={view} href={buildHref('/admin', { progress: view })} active={progress === view}>
              {PROGRESS_VIEW_LABEL[view]}
            </ViewLink>
          ))}
          <span aria-hidden className="mx-2 hidden w-px self-stretch bg-border xl:block" />
          {PROGRESS_VIEWS.map((view) => (
            <ViewLink key={view} href={buildHref('/admin', { workplace: view })} active={workplace === view}>
              {WORKPLACE_VIEW_LABEL[view]}
            </ViewLink>
          ))}
        </nav>
        {reports ? (
          <Reports status={reports} page={page} />
        ) : editorial ? (
          <Editorial status={editorial} kind={kind} page={page} />
        ) : qa ? (
          <Qa status={qa} page={page} />
        ) : progress ? (
          <Progress status={progress} page={page} />
        ) : workplace ? (
          <Workplace status={workplace} page={page} />
        ) : (
          <Submissions status={status} page={page} />
        )}
      </Container>
    </>
  );
}

function ViewLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className="rounded-[var(--radius-sm)] px-3 py-1.5 font-medium text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
    >
      {children}
    </Link>
  );
}

async function Submissions({ status, page }: { status: (typeof SUBMISSION_VIEWS)[number]; page: number }) {
  const list = await getForMember<Paginated<AdminSubmission>>(
    buildHref('/admin/submissions', { status: status === 'ALL' ? undefined : status, page }),
    '/admin',
  );
  if (!list) throw new Error('讀不到投稿清單');
  return (
    <>
      {/* 換清單時重新掛載，不沿用上一份清單的選取位置 */}
      <SubmissionQueue key={`${status}-${page}`} submissions={list.data} empty={<Empty list={list} params={{ status }} />} />
      <Pagination meta={list.meta} pathname="/admin" params={{ status }} />
    </>
  );
}

async function Reports({ status, page }: { status: (typeof REPORT_VIEWS)[number]; page: number }) {
  const list = await getForMember<Paginated<AdminReport>>(
    buildHref('/admin/reports', { status, page }),
    '/admin',
  );
  if (!list) throw new Error('讀不到檢舉清單');
  return (
    <>
      <ReportQueue key={`${status}-${page}`} reports={list.data} empty={<Empty list={list} params={{ reports: status }} />} />
      <Pagination meta={list.meta} pathname="/admin" params={{ reports: status }} />
    </>
  );
}

async function Editorial({
  status,
  kind,
  page,
}: {
  status: (typeof EDITORIAL_VIEWS)[number];
  kind?: EditorialKind;
  page: number;
}) {
  const list = await getForMember<Paginated<AdminEditorialItem>>(
    buildHref('/admin/editorial', { status, kind, page }),
    '/admin',
  );
  if (!list) throw new Error('讀不到編輯內容清單');
  return (
    <>
      <nav aria-label="編輯內容種類" className="mb-5 flex flex-wrap items-center gap-x-1 gap-y-2 text-sm">
        {[undefined, ...EDITORIAL_KINDS].map((option) => (
          <ViewLink
            key={option ?? 'ALL'}
            href={buildHref('/admin', { editorial: status, kind: option })}
            active={kind === option}
          >
            {option ? EDITORIAL_KIND_LABEL[option] : '全部種類'}
          </ViewLink>
        ))}
        <span className="ml-2 tabular-nums text-muted-foreground">共 {list.meta.total} 筆</span>
      </nav>
      <EditorialQueue
        key={`${status}-${kind}-${page}`}
        items={list.data}
        empty={<Empty list={list} params={{ editorial: status, kind }} />}
      />
      <Pagination meta={list.meta} pathname="/admin" params={{ editorial: status, kind }} />
    </>
  );
}

async function Qa({ status, page }: { status: (typeof QA_VIEWS)[number]; page: number }) {
  const list = await getForMember<Paginated<AdminQaPost>>(buildHref('/admin/qa', { status, page }), '/admin');
  if (!list) throw new Error('讀不到問答清單');
  return (
    <>
      <QaQueue key={`${status}-${page}`} posts={list.data} empty={<Empty list={list} params={{ qa: status }} />} />
      <Pagination meta={list.meta} pathname="/admin" params={{ qa: status }} />
    </>
  );
}

async function Progress({ status, page }: { status: (typeof PROGRESS_VIEWS)[number]; page: number }) {
  const list = await getForMember<Paginated<AdminProgress>>(
    buildHref('/admin/progress', { status, page, limit: 50 }),
    '/admin',
  );
  if (!list) throw new Error('讀不到進度回報清單');
  return (
    <>
      <ProgressTable
        key={`${status}-${page}`}
        reports={list.data}
        view={status}
        empty={<Empty list={list} params={{ progress: status }} />}
      />
      <Pagination meta={list.meta} pathname="/admin" params={{ progress: status }} />
    </>
  );
}

async function Workplace({ status, page }: { status: (typeof PROGRESS_VIEWS)[number]; page: number }) {
  const list = await getForMember<Paginated<AdminWorkplace>>(
    buildHref('/admin/workplace', { status, page, limit: 50 }),
    '/admin',
  );
  if (!list) throw new Error('讀不到工作體驗清單');
  return (
    <>
      <WorkplaceTable
        key={`${status}-${page}`}
        reports={list.data}
        view={status}
        empty={<Empty list={list} params={{ workplace: status }} />}
      />
      <Pagination meta={list.meta} pathname="/admin" params={{ workplace: status }} />
    </>
  );
}

interface EmptyProps {
  list: Paginated<unknown>;
  /** 這份清單的網址參數，不含頁數 */
  params: Record<string, string | undefined>;
}

function Empty({ list: { meta }, params }: EmptyProps) {
  // 處理完最後一頁的項目後，前面幾頁可能還有；只剩一頁時不會有換頁連結
  return meta.total > 0 ? (
    <EmptyState
      title="這一頁已經處理完"
      description={`這份清單還有 ${meta.total} 筆。`}
      action={
        <Button asChild variant="outline">
          <Link href={buildHref('/admin', params)}>回到第一頁</Link>
        </Button>
      }
    />
  ) : (
    <EmptyState title="這份清單是空的" />
  );
}

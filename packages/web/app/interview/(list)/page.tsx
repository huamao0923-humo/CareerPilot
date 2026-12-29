import type { Metadata } from 'next';
import Link from 'next/link';
import { MessagesSquare } from 'lucide-react';
import type { InterviewListItem, InterviewResult, Paginated, RoleItem } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FilterForm } from '@/components/blocks/FilterForm';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Pagination } from '@/components/blocks/Pagination';
import { InterviewCard } from '@/components/interview/InterviewCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { getForVisitor, getPublic } from '@/lib/backend';
import { INTERVIEW_RESULT_LABEL } from '@/lib/labels';
import { buildHref, choiceParam, pageParam, textParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = {
  title: '面試心得',
  description: '依公司、職稱與結果查網友分享的面試流程、考題與難度。每篇都經人工審核後才公開。',
};

const RESULTS = Object.keys(INTERVIEW_RESULT_LABEL) as InterviewResult[];

export default async function InterviewListPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const roles = await getPublic<RoleItem[]>('/roles');
  if (!roles) throw new Error('讀不到 /roles');

  const q = textParam(params.q).slice(0, 50);
  const filters = {
    q,
    role: choiceParam(params.role, roles.map(({ slug }) => slug)),
    result: choiceParam(params.result, RESULTS),
  };
  const page = pageParam(params.page);
  const interviews = await getForVisitor<Paginated<InterviewListItem>>(
    buildHref('/interviews', { ...filters, page }),
  );
  if (!interviews) throw new Error('讀不到 /interviews');

  const { data, meta } = interviews;
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHeader
        hall="interview"
        title="面試流程與考題"
        description="查詢面試經驗、結果與難度。每篇心得都經過人工審核。"
        actions={
          <>
            <Button asChild>
              <Link href="/share?from=interview">分享我的面試</Link>
            </Button>
            {roles.some(({ hasPrep }) => hasPrep) && (
              <Button asChild variant="outline">
                <Link href="/interview/roles">依職稱準備面試</Link>
              </Button>
            )}
          </>
        }
      />
      <Container className="py-8">
        <FilterForm
          action="/interview"
          values={filters}
          submitLabel="搜尋"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end"
        >
          <div className="space-y-2 sm:col-span-2 lg:col-span-1">
            <Label htmlFor="q">公司或關鍵字</Label>
            <Input
              id="q"
              name="q"
              type="search"
              maxLength={50}
              defaultValue={q}
              placeholder="公司名稱或職務"
              enterKeyHint="search"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">職稱</Label>
            <Select id="role" name="role" defaultValue={filters.role ?? ''}>
              <option value="">全部職稱</option>
              {[...new Set(roles.map(({ category }) => category))].map((category) => (
                <optgroup key={category} label={category}>
                  {roles
                    .filter((role) => role.category === category)
                    .map(({ slug, name }) => (
                      <option key={slug} value={slug}>
                        {name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="result">結果</Label>
            <Select id="result" name="result" defaultValue={filters.result ?? ''}>
              <option value="">全部結果</option>
              {RESULTS.map((result) => (
                <option key={result} value={result}>
                  {INTERVIEW_RESULT_LABEL[result]}
                </option>
              ))}
            </Select>
          </div>
        </FilterForm>

        <div className="mt-8 mb-4 flex items-baseline justify-between gap-4">
          <h2 className="font-semibold tabular-nums">
            <span role="status">
              {filtered ? '符合條件的心得' : '全部心得'} {meta.total.toLocaleString('zh-TW')} 篇
            </span>
          </h2>
          {filtered && (
            <Link href="/interview" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              清除條件
            </Link>
          )}
        </div>

        {data.length > 0 ? (
          <>
            <ul className="space-y-3">
              {data.map((interview) => (
                <InterviewCard key={interview.publicId} interview={interview} />
              ))}
            </ul>
            <Pagination meta={meta} pathname="/interview" params={filters} />
          </>
        ) : meta.total > 0 ? (
          <EmptyState
            title={`沒有第 ${page} 頁`}
            action={
              <Button asChild variant="outline">
                <Link href={buildHref('/interview', filters)}>回到第一頁</Link>
              </Button>
            }
          />
        ) : filtered ? (
          <EmptyState
            icon={<MessagesSquare />}
            title="沒有符合條件的面試心得"
            description={
              q
                ? '可以縮短關鍵字、放寬職稱或結果，或到公司搜尋查這家公司的官方薪資資料。'
                : '這個條件還沒有人分享，可以放寬職稱或結果再試一次。'
            }
            action={
              <Button asChild variant="outline">
                {q ? (
                  <Link href={buildHref('/companies', { q })}>到公司搜尋找「{q}」</Link>
                ) : (
                  <Link href="/interview">看全部心得</Link>
                )}
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<MessagesSquare />}
            title="還沒有公開的面試心得"
            description="投稿通過人工審核後會出現在這裡。如果你最近面試過，可以登入後分享面試經驗；也可以先查公司的官方薪資資料。"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link href="/share?from=interview">分享我的面試</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/companies">查公司</Link>
                </Button>
              </div>
            }
          />
        )}
      </Container>
    </>
  );
}

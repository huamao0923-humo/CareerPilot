import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CompanyDetail } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { InviteLink } from '@/components/blocks/InviteLink';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { companyHref, type CompanyTab } from '@/lib/halls';
import { buildHref, choiceParam, idParam, pageParam, type SearchParams } from '@/lib/search-params';
import { cn } from '@/lib/utils';
import { CompanyCard, MARKET_LABEL } from './CompanyCard';
import { CompanyNotes } from './CompanyNotes';
import { HiringGuides } from './HiringGuides';
import { InterviewTab } from './InterviewTab';
import { OverviewTab } from './OverviewTab';
import { ProgressStats } from './ProgressStats';
import { SalaryTab } from './SalaryTab';
import { WorkplaceTab } from './WorkplaceTab';

interface Props {
  params: Promise<{ id: string }>;
  searchParams: SearchParams;
}

const TABS: Array<{ tab?: CompanyTab; label: string }> = [
  { label: '總覽' },
  { tab: 'interview', label: '面試' },
  { tab: 'salary', label: '薪資' },
  { tab: 'workplace', label: '工作體驗' },
];

async function getCompany({ params }: Props): Promise<CompanyDetail> {
  const id = idParam((await params).id);
  const company = id ? await getForVisitor<CompanyDetail>(`/companies/${id}`) : null;
  if (!company) notFound();
  return company;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, shortName, official, interviewStats, salaryStats, hiringGuides, guide, notes, departments } =
    await getCompany(props);
  // 只有登記資料的公司頁不給搜尋引擎收錄，避免搜到標題寫著心得、點進來卻沒有內容
  const hasContent =
    official ||
    interviewStats.total > 0 ||
    salaryStats.contributors !== null ||
    hiringGuides.length > 0 ||
    guide ||
    notes ||
    departments;
  return {
    title: `${shortName ?? name} 面試心得與薪資`,
    description: official
      ? `${name} ${official.year} 年非主管員工薪資的政府公開資料，以及會員分享的面試心得與薪資統計。`
      : `${name} 的面試心得與薪資統計。`,
    robots: hasContent ? undefined : { index: false },
  };
}

export default async function CompanyPage(props: Props) {
  const [company, searchParams] = await Promise.all([getCompany(props), props.searchParams]);
  const { id, name, shortName, market, stockCode, industry } = company;
  const current = choiceParam(searchParams.tab, ['interview', 'salary', 'workplace']);
  const hasInterviews = company.interviewStats.total > 0;
  const interviewTab = <InterviewTab company={company} page={pageParam(searchParams.page)} />;

  return (
    <div data-hall={current}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: organizationJsonLd(company) }}
      />
      <PageHeader
        scene="company"
        title={shortName ?? name}
        description={[
          shortName && name,
          stockCode && `${market ? MARKET_LABEL[market] : ''} ${stockCode}`.trim(),
          industry,
        ]
          .filter(Boolean)
          .join(' · ')}
        actions={
          <>
            {current !== 'workplace' && (
              <Button asChild>
                <Link href={buildHref('/share', { from: current, company: id })}>分享經驗</Link>
              </Button>
            )}
            <InviteLink
              path={
                current === 'workplace'
                  ? buildHref('/workplace/new', { company: id })
                  : buildHref('/share', { from: 'interview', company: id })
              }
              label="複製邀請連結"
            />
          </>
        }
      />
      <nav aria-label="公司資料分頁" className="company-tabs border-b bg-card">
        <Container className="flex gap-1" data-active={current ?? 'overview'}>
          {TABS.map(({ tab, label }) => (
            <Link
              key={label}
              href={companyHref(id, tab)}
              scroll={false}
              aria-current={tab === current ? 'page' : undefined}
              className={cn(
                'border-b-2 px-4 py-3 text-sm font-semibold',
                tab === current
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </Link>
          ))}
        </Container>
      </nav>
      <Container className="gap-8 py-8 md:py-10 xl:flex xl:items-start">
        <div key={current ?? 'overview'} className="company-panel min-w-0 flex-1 space-y-12">
          {current === 'interview' ? (
            <>
              {/* 有投稿時先看網友的經驗；還沒有人投稿時先看整理好的資料，邀請放最後 */}
              {hasInterviews && interviewTab}
              <HiringGuides guides={company.hiringGuides} />
              <CompanyNotes content={company.notes} topic="INTERVIEW" />
              <ProgressStats company={company} />
              {!hasInterviews && interviewTab}
            </>
          ) : current === 'salary' ? (
            <SalaryTab company={company} />
          ) : current === 'workplace' ? (
            <WorkplaceTab company={company} />
          ) : (
            <OverviewTab company={company} />
          )}
        </div>
        <CompanyCard company={company} className="mt-12 xl:sticky xl:top-24 xl:mt-0 xl:w-80 xl:shrink-0" />
      </Container>
    </div>
  );
}

/** 只放公司登記的事實。網友統計樣本小，也不是評分，不輸出 rating 類標記。 */
function organizationJsonLd(company: CompanyDetail): string {
  const { name, shortName, taxId, stockCode, address, websiteUrl } = company;
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': stockCode ? 'Corporation' : 'Organization',
    name,
    alternateName: shortName ?? undefined,
    taxID: taxId ?? undefined,
    tickerSymbol: stockCode ?? undefined,
    address: address ?? undefined,
    url: websiteUrl ?? undefined,
  }).replace(/</g, '\\u003c'); // 公司名稱可由網友新增，不能讓它提前結束 script
}

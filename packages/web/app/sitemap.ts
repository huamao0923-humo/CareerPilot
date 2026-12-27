import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import type {
  CompanyListItem,
  InterviewListItem,
  Paginated,
  RoleItem,
} from '@careerpilot/shared';
import { getPublic } from '@/lib/backend';
import { companyHref } from '@/lib/halls';
import { withoutOther } from '@/lib/roles';
import { SITE_URL } from '@/lib/site';

const ONE_DAY = 60 * 60 * 24;
const PAGE_SIZE = 50;
const CONCURRENCY = 5;
/** 單一 sitemap 上限為 50,000 筆；兩類各留一半以內 */
const MAX_ITEMS = 24_000;

const STATIC_PATHS = [
  '',
  '/interview',
  '/salary',
  '/salary/roles',
  '/salary/offer',
  '/salary/map',
  '/jobs',
  '/companies',
  '/sources',
  '/guidelines',
  '/terms',
  '/privacy',
];

/** 分批讀取，每批最多同時 5 個請求。任何一頁失敗就整份失敗，不輸出不完整的 sitemap。 */
async function fetchAll<T>(path: string): Promise<T[]> {
  const fetchPage = async (page: number) => {
    const result = await getPublic<Paginated<T>>(`${path}?limit=${PAGE_SIZE}&page=${page}`, ONE_DAY);
    if (!result) throw new Error(`sitemap 讀不到 ${path}`);
    return result;
  };

  const first = await fetchPage(1);
  const items = [...first.data];
  const lastPage = Math.min(first.meta.lastPage, MAX_ITEMS / PAGE_SIZE);
  for (let page = 2; page <= lastPage; page += CONCURRENCY) {
    const batch = Array.from({ length: Math.min(CONCURRENCY, lastPage - page + 1) }, (_, i) => page + i);
    for (const { data } of await Promise.all(batch.map(fetchPage))) items.push(...data);
  }
  return items;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // 資料來自後端，不在建置時產生
  const [companies, interviews, roles] = await Promise.all([
    fetchAll<CompanyListItem>('/companies'),
    fetchAll<InterviewListItem>('/interviews'),
    getPublic<RoleItem[]>('/roles', ONE_DAY),
  ]);
  if (!roles) throw new Error('sitemap 讀不到 /roles');
  const prepared = withoutOther(roles).filter(({ hasPrep }) => hasPrep);

  return [
    ...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` })),
    // 只有登記資料的公司頁設為不收錄（見公司頁的 robots），不列入
    ...companies
      .filter(({ official, interviewCount }) => official || interviewCount > 0)
      .map(({ id }) => ({ url: `${SITE_URL}${companyHref(id)}` })),
    ...withoutOther(roles).map(({ slug }) => ({ url: `${SITE_URL}/salary/roles/${slug}` })),
    ...(prepared.length > 0 ? [{ url: `${SITE_URL}/interview/roles` }] : []),
    ...prepared.map(({ slug }) => ({ url: `${SITE_URL}/interview/roles/${slug}` })),
    ...interviews.map(({ publicId, publishedPeriod }) => ({
      url: `${SITE_URL}/interview/${publicId}`,
      // 只公開到半年時不是有效日期，略過
      ...(!publishedPeriod.includes('H') && { lastModified: publishedPeriod }),
    })),
  ];
}

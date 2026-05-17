import type { Metadata } from 'next';
import { fetchFromBackend } from '@/lib/api-server';
import CompanySearch from '@/components/company/CompanySearch';
import { Container } from '@/components/blocks/Container';
import { Eyebrow } from '@/components/brand/Brand';
import { OrbitRings, StarCompass } from '@/components/brand/icons';
import CompaniesClient from './CompaniesClient';
import type { IndustryFacet } from '@/components/company/CompanyFilterPanel';
import type { SortValue } from '@/components/company/CompanySortBar';

export const metadata: Metadata = {
  title: '公司檢索',
  description: '探索全台幸福企業，查看真實薪資與面試評價',
};

export const revalidate = 120;

interface ListCompany {
  id: number;
  name: string;
  industry?: string;
  overallRating: number;
  reviewCount: number;
  avgSalary: number;
  salarySatisfaction: number;
}

interface ListResponse {
  data: ListCompany[];
  meta: { total: number; page: number; lastPage: number; limit: number };
}

interface PageProps {
  searchParams: Promise<{
    industries?: string;
    industry?: string; // backward-compat from old links
    minRating?: string;
    sort?: string;
    page?: string;
  }>;
}

const LIMIT = 12;

export default async function CompaniesPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  // Back-compat: ?industry=foo → ?industries=foo
  const industriesParam = sp.industries ?? sp.industry ?? '';
  const industries = industriesParam ? industriesParam.split(',').filter(Boolean) : [];
  const minRating = sp.minRating ? parseFloat(sp.minRating) : 0;
  const sort: SortValue = (['popular', 'rating', 'salary', 'newest'] as const).includes(
    sp.sort as SortValue,
  )
    ? (sp.sort as SortValue)
    : 'popular';
  const page = sp.page ? parseInt(sp.page, 10) || 1 : 1;

  const qs = new URLSearchParams();
  if (industries.length) qs.set('industries', industries.join(','));
  if (minRating > 0) qs.set('minRating', String(minRating));
  if (sort !== 'popular') qs.set('sort', sort);
  if (page > 1) qs.set('page', String(page));
  qs.set('limit', String(LIMIT));

  const [facets, result] = await Promise.all([
    fetchFromBackend<IndustryFacet[]>('/companies/industries', {
      next: { revalidate: 600 },
    }),
    fetchFromBackend<ListResponse>(`/companies/list?${qs.toString()}`, {
      next: { revalidate: 60 },
    }),
  ]);

  const safeFacets = facets ?? [];
  const safeResult: ListResponse = result ?? {
    data: [],
    meta: { total: 0, page: 1, lastPage: 1, limit: LIMIT },
  };

  return (
    <main className="min-h-screen bg-[#F4F7FC]">
      <section className="relative hero-bg noise overflow-hidden">
        <OrbitRings tone="#67D6FF" />
        <div aria-hidden className="absolute -right-32 top-1/2 -translate-y-1/2 pointer-events-none">
          <StarCompass size={600} opacity={0.12} />
        </div>
        <div className="relative max-w-[1280px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-12 md:pb-16 text-center">
          <Eyebrow>
            <span className="font-tc">DISCOVER & CONNECT · 公司檢索</span>
          </Eyebrow>
          <h1
            className="font-extrabold mt-6 text-white text-[36px] md:text-[56px]"
            style={{ lineHeight: 1.1, letterSpacing: '-0.02em' }}
          >
            <span className="font-tc">探索全台 </span>
            <span className="text-gradient-hero font-tc">幸福企業</span>
          </h1>
          <p className="font-tc mt-4 mx-auto text-white/70 max-w-[640px] text-base md:text-[17px]">
            海量職缺與真實評價，助你找到心目中的理想職場。
          </p>
          <div className="mt-8 mx-auto max-w-2xl">
            <CompanySearch />
          </div>
        </div>
      </section>

      <Container className="py-10" id="company-list-section">
        <CompaniesClient
          initialFacets={safeFacets}
          initialResult={safeResult}
          initialIndustries={industries}
          initialMinRating={minRating}
          initialSort={sort}
          initialPage={page}
        />
      </Container>
    </main>
  );
}

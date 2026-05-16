import type { Metadata } from 'next';
import { Sparkles } from 'lucide-react';
import { fetchFromBackend } from '@/lib/api-server';
import CompanySearch from '@/components/company/CompanySearch';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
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
    <main className="min-h-screen">
      <PageHero
        tone="dark"
        heroStyle="constellation"
        eyebrow={
          <>
            <Sparkles className="size-3.5" /> DISCOVER & CONNECT
          </>
        }
        title={
          <>
            探索全台<span className="text-gradient-brand-hero">幸福企業</span>
          </>
        }
        subtitle="海量職缺與真實評價，助你找到心目中的理想職場。"
        bottomSlot={
          <div className="mx-auto max-w-2xl">
            <CompanySearch />
          </div>
        }
      />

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

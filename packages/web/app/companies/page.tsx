import type { Metadata } from 'next';
import { Sparkles, Flame, Coins, Building2, SearchX } from 'lucide-react';
import { fetchFromBackend } from '@/lib/api-server';
import CompanyCard from '@/components/company/CompanyCard';
import IndustryFilter from '@/components/company/IndustryFilter';
import CompanySearch from '@/components/company/CompanySearch';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: '公司檢索',
  description: '探索全台幸福企業，查看真實薪資與面試評價',
};

export const revalidate = 120;

interface RankCompany {
  id: number;
  name: string;
  industry: string;
  overallRating: number;
  reviewCount: number;
  avgSalary: number;
  avgBonus: number;
}

interface PageProps {
  searchParams: Promise<{ industry?: string }>;
}

export default async function CompaniesPage({ searchParams }: PageProps) {
  const { industry = '' } = await searchParams;
  const query = industry ? `?industry=${encodeURIComponent(industry)}` : '';

  const [hot, highSalary] = await Promise.all([
    fetchFromBackend<RankCompany[]>(`/companies/rankings/hot${query}`, { next: { revalidate: 120 } }),
    fetchFromBackend<RankCompany[]>(`/companies/rankings/high-salary${query}`, { next: { revalidate: 120 } }),
  ]);

  const isEmpty = (hot ?? []).length === 0 && (highSalary ?? []).length === 0;

  return (
    <main className="min-h-screen">
      <PageHero
        tone="dark"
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
        subtitle="海量職缺與真實評價，助你找到心目中的理想職場。輸入公司名稱，立即查看詳細情報。"
        bottomSlot={
          <div className="mx-auto max-w-2xl">
            <CompanySearch />
          </div>
        }
      />

      <Container className="py-12" id="company-list-section">
        <IndustryFilter />

        {isEmpty ? (
          <EmptyState
            icon={<SearchX />}
            title="此分類暫無公司資料"
            description="試著清除篩選條件或瀏覽其他產業"
            action={
              <Button asChild variant="outline">
                <a href="?">清除篩選</a>
              </Button>
            }
          />
        ) : (
          <div className="space-y-12">
            <RankingSection
              icon={<Flame />}
              title="熱門公司排行"
              subtitle={industry ? `${industry} 產業` : '全產業'}
              companies={hot ?? []}
            />
            <RankingSection
              icon={<Coins />}
              title="高薪資企業排行"
              subtitle={industry ? `${industry} 產業` : '全產業'}
              companies={highSalary ?? []}
            />
          </div>
        )}
      </Container>
    </main>
  );
}

function RankingSection({
  icon,
  title,
  subtitle,
  companies,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  companies: RankCompany[];
}) {
  if (companies.length === 0) return null;
  return (
    <section>
      <SectionHeader
        icon={icon}
        title={title}
        subtitle={`${subtitle} · ${companies.length} 家`}
        action={
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Building2 className="size-3.5" /> 顯示前 {companies.length} 名
          </span>
        }
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {companies.map((c, i) => (
          <CompanyCard key={c.id} company={c} rank={i + 1} />
        ))}
      </div>
    </section>
  );
}

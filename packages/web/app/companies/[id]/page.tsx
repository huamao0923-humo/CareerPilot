import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchFromBackend } from '@/lib/api-server';
import CompanyHeader from '@/components/company/CompanyHeader';
import CompanyRadarChart from '@/components/company/CompanyRadarChart';
import CompanyPostList from '@/components/company/CompanyPostList';
import { Container } from '@/components/blocks/Container';

interface CompanyData {
  id: number;
  name: string;
  industry?: string;
  taxId?: string;
  capital?: number;
  address?: string;
  websiteUrl?: string;
  stockCode?: string;
  reviewCount: number;
  stats?: {
    avgSalary: number;
    avgBonus: number;
    passRate: number;
    overallRating: number;
    salaryDataPoints: number;
    ratings: {
      environment: number;
      hr: number;
      interview: number;
      workload: number;
      overtime: number;
      atmosphere: number;
      manager: number;
    };
  };
  interviews: Parameters<typeof CompanyPostList>[0]['interviews'];
  workShares: Parameters<typeof CompanyPostList>[0]['workShares'];
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const company = await fetchFromBackend<CompanyData>(`/companies/${id}`, { next: { revalidate: 1800 } });
  if (!company) return { title: '找不到公司' };
  return {
    title: `${company.name} 評價薪資`,
    description: `${company.name}（${company.industry ?? '未分類'}）共 ${company.reviewCount} 篇面試心得與職場分享`,
    openGraph: {
      title: `${company.name} | Career Scope`,
      description: `${company.name} 真實評價、薪資揭露`,
    },
  };
}

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const company = await fetchFromBackend<CompanyData>(`/companies/${id}`, { next: { revalidate: 1800 } });
  if (!company) notFound();

  return (
    <main className="min-h-screen bg-[#F4F7FC]">
      <CompanyHeader
        name={company.name}
        industry={company.industry}
        taxId={company.taxId}
        capital={company.capital}
        address={company.address}
        websiteUrl={company.websiteUrl}
        stockCode={company.stockCode}
        reviewCount={company.reviewCount}
        stats={company.stats}
      />

      <Container size="content" className="py-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <div className="order-2 space-y-6 lg:order-1">
            <CompanyPostList
              interviews={company.interviews ?? []}
              workShares={company.workShares ?? []}
            />
          </div>
          <aside className="order-1 lg:order-2 lg:sticky lg:top-24 lg:h-fit">
            <CompanyRadarChart ratings={company.stats?.ratings} />
          </aside>
        </div>
      </Container>
    </main>
  );
}

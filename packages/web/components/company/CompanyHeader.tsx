import { TrendingUp, Star, Target, Wallet, MapPin, Globe, Hash } from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { MeshGradient } from '@/components/blocks/MeshGradient';
import { StatCard } from '@/components/blocks/StatCard';
import { Badge } from '@/components/ui/badge';

interface CompanyHeaderProps {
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
    overallRating: number;
    passRate: number;
  };
}

function formatCapital(val?: number) {
  if (!val) return '未公開';
  const yi = val / 100000000;
  if (yi >= 1) return `${yi.toFixed(1)} 億`;
  return `${(val / 10000).toFixed(0)} 萬`;
}

export default function CompanyHeader({
  name,
  industry,
  taxId,
  capital,
  address,
  websiteUrl,
  stockCode,
  reviewCount,
  stats,
}: CompanyHeaderProps) {
  const avgMonthly = stats?.avgSalary ? Math.round(stats.avgSalary).toLocaleString() : '-';
  const overall = stats?.overallRating ? Number(stats.overallRating).toFixed(1) : '-';
  const passRate = stats?.passRate ? `${Math.round(stats.passRate * 100)}%` : '-';

  return (
    <section className="relative overflow-hidden border-b border-border/50 pb-12 pt-12">
      <MeshGradient intensity="subtle" />

      <Container className="relative z-10">
        <div className="mb-8 flex items-start gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-[var(--radius-lg)] bg-gradient-cta text-2xl font-extrabold text-white shadow-glow-primary">
            {name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-foreground md:text-4xl">
              {name}
            </h1>
            <div className="mb-2 flex flex-wrap gap-2">
              {industry && <Badge variant="primary">{industry}</Badge>}
              {stockCode && (
                <Badge variant="amber" className="gap-1">
                  <TrendingUp className="size-3" /> {stockCode}
                </Badge>
              )}
              {taxId && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Hash className="size-3" /> {taxId}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              已收錄 <span className="font-bold text-foreground">{reviewCount}</span> 篇真實評論
            </p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <StatCard label="平均月薪" value={`$${avgMonthly}`} tone="emerald" icon={<Wallet />} />
          <StatCard
            label="整體評分"
            value={overall === '-' ? '-' : `${overall}`}
            tone="amber"
            icon={<Star />}
            hint={overall === '-' ? undefined : '滿分 5.0'}
          />
          <StatCard label="錄取率" value={passRate} tone="primary" icon={<Target />} />
          <StatCard label="資本額" value={formatCapital(capital)} tone="violet" icon={<Hash />} />
        </div>

        {(address || websiteUrl) && (
          <div className="rounded-[var(--radius-md)] border border-border/60 bg-card/80 p-4 text-sm text-muted-foreground backdrop-blur space-y-1.5">
            {address && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>{address}</span>
              </p>
            )}
            {websiteUrl && (
              <p className="flex items-start gap-2">
                <Globe className="mt-0.5 size-4 shrink-0 text-primary" />
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-primary hover:underline"
                >
                  {websiteUrl}
                </a>
              </p>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}

import {
  IBuilding,
  IGlobe,
  IMapPin,
  IStar,
  ITarget,
  ITrending,
  OrbitRings,
  StarCompass,
} from '@/components/brand/icons';
import { Container } from '@/components/blocks/Container';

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

const STATS_TONE: Record<string, { tint: string; tone: string }> = {
  emerald: { tint: 'bg-emerald-50', tone: 'text-emerald-600' },
  amber: { tint: 'bg-amber-50', tone: 'text-amber-600' },
  career: { tint: 'bg-mist', tone: 'text-career' },
  violet: { tint: 'bg-violet-50', tone: 'text-violet-600' },
};

function StatTile({
  label,
  value,
  hint,
  icon,
  toneKey = 'career',
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ReactNode;
  toneKey?: keyof typeof STATS_TONE;
}) {
  const { tint, tone } = STATS_TONE[toneKey];
  return (
    <div className="card-hover rounded-2xl border border-navy-950/8 bg-white p-4 md:p-5">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tint} ${tone}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="font-tc text-[11.5px] text-navy-950/55 tracking-wide">{label}</div>
          <div className="font-extrabold text-navy-950 text-[19px] mt-0.5 font-mono truncate">
            {value}
          </div>
          {hint && <div className="text-[10.5px] text-navy-950/45 font-tc">{hint}</div>}
        </div>
      </div>
    </div>
  );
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
  const avgMonthly = stats?.avgSalary ? `$${Math.round(stats.avgSalary).toLocaleString()}` : '—';
  const overall = stats?.overallRating ? Number(stats.overallRating).toFixed(1) : '—';
  const passRate = stats?.passRate ? `${Math.round(stats.passRate * 100)}%` : '—';

  return (
    <section className="relative hero-bg noise overflow-hidden">
      <OrbitRings tone="#67D6FF" />
      <div aria-hidden className="absolute -right-24 top-1/2 -translate-y-1/2 pointer-events-none">
        <StarCompass size={520} opacity={0.1} />
      </div>

      <Container className="relative z-10 py-12 md:py-16">
        <div className="flex items-start gap-4 md:gap-5">
          <div
            className="flex size-16 md:size-20 shrink-0 items-center justify-center rounded-2xl text-2xl md:text-3xl font-extrabold text-white shadow-glow"
            style={{ background: 'linear-gradient(135deg, #0034AF 0%, #2D84FF 100%)' }}
          >
            {name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1 text-white">
            <h1 className="font-tc font-extrabold text-3xl md:text-5xl tracking-tight">{name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px]">
              {industry && (
                <span className="px-2.5 py-1 rounded-full bg-white/15 text-white/95 font-tc backdrop-blur">
                  {industry}
                </span>
              )}
              {stockCode && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-200 font-mono">
                  <ITrending size={12} /> {stockCode}
                </span>
              )}
              {taxId && (
                <span className="inline-flex items-center gap-1 text-white/55 font-mono">
                  # {taxId}
                </span>
              )}
            </div>
            <p className="font-tc mt-3 text-white/65 text-[13.5px]">
              已收錄 <span className="font-bold text-white">{reviewCount}</span> 篇真實評論
            </p>
          </div>
        </div>
      </Container>

      {/* 漸層淡入背景，讓 stats 浮在 hero/卡片之間 */}
      <div
        aria-hidden
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, transparent, #F4F7FC)' }}
      />

      <Container className="relative z-20 pb-6 -mt-2">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <StatTile label="平均月薪" value={avgMonthly} icon={<IBuilding size={18} />} toneKey="emerald" />
          <StatTile
            label="整體評分"
            value={overall}
            icon={<IStar size={18} />}
            toneKey="amber"
            hint={overall === '—' ? undefined : '滿分 5.0'}
          />
          <StatTile label="錄取率" value={passRate} icon={<ITarget size={18} />} toneKey="career" />
          <StatTile label="資本額" value={formatCapital(capital)} icon={<IBuilding size={18} />} toneKey="violet" />
        </div>

        {(address || websiteUrl) && (
          <div className="mt-4 rounded-2xl border border-navy-950/8 bg-white p-4 text-sm text-navy-950/65 space-y-1.5">
            {address && (
              <p className="flex items-start gap-2 font-tc">
                <IMapPin size={16} className="mt-0.5 shrink-0 text-career" />
                <span>{address}</span>
              </p>
            )}
            {websiteUrl && (
              <p className="flex items-start gap-2 font-tc">
                <IGlobe size={16} className="mt-0.5 shrink-0 text-career" />
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-career hover:underline"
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

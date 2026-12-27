import Link from 'next/link';
import type { CompanyDetail, CompanySize, Market } from '@careerpilot/shared';
import { ExternalLink } from '@/components/blocks/ExternalLink';
import { displayUrl } from '@/lib/editorial';
import { formatWan } from '@/lib/format';
import { companyHref } from '@/lib/halls';
import { isListed, OFFICIAL_SOURCES } from '@/lib/sources';

export const MARKET_LABEL: Record<Market, string> = {
  TWSE: '上市',
  TPEX: '上櫃',
  EMERGING: '興櫃',
  PUBLIC: '公開發行',
};

const linkClass = 'font-semibold text-primary underline-offset-4 hover:underline';

/** 三個分頁共用的公司資料卡；網友自行新增的公司沒有任何登記資料時不顯示。 */
export function CompanyCard({ company, className }: { company: CompanyDetail; className?: string }) {
  const { id, market, stockCode, industry, official, size, capital, taxId, address, websiteUrl } = company;
  const facts: Array<[label: string, value: React.ReactNode]> = [];
  if (stockCode) facts.push([market === 'PUBLIC' ? '公司代號' : '股票代號', `${market ? MARKET_LABEL[market] : ''} ${stockCode}`.trim()]);
  if (industry) facts.push(['產業', industry]);
  if (official?.medianAnnual) {
    facts.push([
      `${official.year} 年非主管薪資中位數`,
      <Link key="median" href={companyHref(id, 'salary')} className={linkClass}>
        {formatWan(official.medianAnnual)}
      </Link>,
    ]);
  }
  if (size) facts.push(['員工規模', <Size key="size" size={size} />]);
  if (capital) facts.push([market ? '實收資本額' : '登記資本額', formatCapital(capital)]);
  if (taxId) facts.push(['統一編號', taxId]);
  if (address) facts.push(['地址', address]);
  if (websiteUrl) {
    facts.push([
      '網站',
      <ExternalLink key="website" href={websiteUrl} className={linkClass}>
        {displayUrl(websiteUrl).replace(/\/$/, '')}
      </ExternalLink>,
    ]);
  }
  if (facts.length === 0) return null;

  return (
    <aside aria-label="公司資料" className={className}>
      <div className="overflow-hidden rounded-[var(--radius-lg)] border bg-card">
        <h2 className="border-b px-5 py-4 text-lg font-bold">公司資料</h2>
        <dl className="grid gap-x-8 gap-y-4 p-5 sm:grid-cols-2 xl:grid-cols-1">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 break-words tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {/* 沒有上市櫃的公司，產業與名稱來自稅籍登記 */}
        {taxId && !isListed(market) && (
          <p className="border-t px-5 py-3 text-xs text-muted-foreground">
            {market ? '來源：證交所、櫃買中心' : (
              <>
                來源：
                <ExternalLink href={OFFICIAL_SOURCES.TAX_REGISTER.href} className="underline underline-offset-2">
                  {OFFICIAL_SOURCES.TAX_REGISTER.short}
                </ExternalLink>
                登記資料，產業可能和實際本業不同。
              </>
            )}
          </p>
        )}
      </div>
    </aside>
  );
}

function Size({ size: { band, basis, asOf } }: { size: CompanySize }) {
  const [year, month] = asOf.split('-');
  const range = band === '5000+' ? '5,000 人以上' : `${band.split('-').map((n) => Number(n).toLocaleString('zh-TW')).join('–')} 人`;
  const source = OFFICIAL_SOURCES[basis === 'FILING' ? 'MOPS' : 'QUOTA_LIST'];
  return (
    <>
      {range}
      <span className="mt-0.5 block text-xs text-muted-foreground">
        {basis === 'FILING'
          ? `${year} 年非主管全時員工，金控含子公司。來源：`
          : `依 ${year} 年 ${Number(month)} 月的法定進用人數推估。來源：`}
        <ExternalLink href={source.href} className="underline underline-offset-2">
          {basis === 'FILING' ? source.short : source.name}
        </ExternalLink>
      </span>
    </>
  );
}

function formatCapital(amount: number): string {
  if (amount < 100_000_000) return formatWan(amount);
  return `${(amount / 100_000_000).toLocaleString('zh-TW', { maximumFractionDigits: 1 })} 億元`;
}

'use client';

import { useEffect, useState } from 'react';
import type { RoleItem } from '@careerpilot/shared';
import { OfficialDataCard } from '@/components/blocks/OfficialDataCard';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { CompanyPicker, type CompanyChoice } from '@/components/company/CompanyPicker';
import { RolePicker } from '@/components/role/RolePicker';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { formatMoney, formatWan } from '@/lib/format';
import { withoutOther } from '@/lib/roles';
import { isListed, salarySource } from '@/lib/sources';
import { Difference } from './Difference';
import type { EvaluatedOffer } from './OfferComparison';

interface OfferBenchmarkProps {
  /** null 表示讀取失敗 */
  roles: RoleItem[] | null;
  /** 已填好、可以計算的 Offer */
  offers: EvaluatedOffer[];
}

export function OfferBenchmark({ roles, offers }: OfferBenchmarkProps) {
  const [company, setCompany] = useState<CompanyChoice | null>(null);
  const [role, setRole] = useState<string | null>(null);

  return (
    <section>
      <SectionHeader
        title="對照政府資料（選用）"
        description="選了公司或職務後，只會向伺服器查詢那一筆公開資料，你填的金額不會一起送出。"
      />
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="benchmark-company">上市櫃公司</Label>
            <CompanyPicker id="benchmark-company" value={company} onChange={setCompany} />
          </div>
          {company?.id != null && <CompanyBenchmark id={company.id} offers={offers} />}
        </div>
        <div className="min-w-0 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="benchmark-role">職務</Label>
            {roles ? (
              <RolePicker id="benchmark-role" roles={withoutOther(roles)} value={role} onChange={setRole} />
            ) : (
              <p className="text-sm text-muted-foreground">目前讀不到職務清單，請稍後再重新整理。</p>
            )}
          </div>
          {/* 換職務時重新掛載，清掉選好的行業 */}
          {role && <RoleBenchmark key={role} slug={role} offers={offers} />}
        </div>
      </div>
    </section>
  );
}

function CompanyBenchmark({ id, offers }: { id: number; offers: EvaluatedOffer[] }) {
  const { data, error } = useLookup(id, api.company);
  if (!data) return <LookupStatus error={error} />;

  const { official, market } = data;
  if (!official || official.medianAnnual === null || !isListed(market)) {
    return <p className="text-sm">這家公司沒有政府公開的薪資中位數。</p>;
  }
  return (
    <OfficialDataCard
      label={`${data.shortName ?? data.name}薪資中位數（年薪）`}
      value={formatWan(official.medianAnnual)}
      year={official.year}
      source={salarySource(official, market)}
      scope="全公司非主管全時員工，不分職務與年資"
    >
      <Differences label="總年薪" offers={offers} get={(offer) => offer.total} reference={official.medianAnnual} />
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        各職務與年資的薪資可能差很多，所以高於或低於這個數字，不代表 Offer 是高是低。
      </p>
    </OfficialDataCard>
  );
}

function RoleBenchmark({ slug, offers }: { slug: string; offers: EvaluatedOffer[] }) {
  const { data, error } = useLookup(slug, api.role);
  const [industryName, setIndustryName] = useState('');
  if (!data) return <LookupStatus error={error} />;

  const { official } = data;
  if (!official) {
    return <p className="text-sm">勞動部調查沒有和「{data.name}」相符的職類，無法對照。</p>;
  }
  const { occupation, year, industries } = official;
  const industry = industries.find((row) => row.industry === industryName);
  const scope = `職類「${occupation}」，${industry ? industry.industry : '各行業平均的最低到最高'}`;
  const annuals = industries.flatMap((row) => row.annual ?? []);

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="benchmark-industry">行業</Label>
        <Select
          id="benchmark-industry"
          value={industryName}
          onChange={(event) => setIndustryName(event.target.value)}
        >
          <option value="">先看各行業範圍</option>
          {industries.map((row) => (
            <option key={row.industry} value={row.industry}>
              {row.industry}
            </option>
          ))}
        </Select>
      </div>
      <OfficialDataCard
        label="平均月經常性薪資（7 月）"
        value={
          industry
            ? formatMoney(industry.monthlyRegular)
            : formatRange(industries.map((row) => row.monthlyRegular), formatMoney)
        }
        year={year}
        source="MOL"
        scope={scope}
      >
        {industry && (
          <Differences
            label="月底薪"
            offers={offers}
            get={(offer) => offer.baseMonthly}
            reference={industry.monthlyRegular}
          />
        )}
      </OfficialDataCard>
      {(industry ? industry.annual !== null : annuals.length > 0) && (
        <OfficialDataCard
          label="平均全年薪資"
          value={industry?.annual ? formatWan(industry.annual) : formatRange(annuals, formatWan)}
          year={year - 1}
          source="MOL"
          scope={scope}
        >
          {industry?.annual && (
            <Differences label="總年薪" offers={offers} get={(offer) => offer.total} reference={industry.annual} />
          )}
        </OfficialDataCard>
      )}
      <p className="text-sm leading-relaxed text-muted-foreground">
        {!industry && '選了行業才會計算差額。'}
        職類的範圍可能比「{data.name}」更廣，也不分年資與地區。月經常性薪資包含每月固定津貼與獎金，和你填的月底薪不完全相同。
      </p>
    </>
  );
}

function formatRange(amounts: number[], format: (amount: number) => string): string {
  const [min, max] = [Math.min(...amounts), Math.max(...amounts)];
  return min === max ? format(min) : `${format(min)} – ${format(max)}`;
}

interface DifferencesProps {
  label: string;
  offers: EvaluatedOffer[];
  get: (offer: EvaluatedOffer) => number;
  reference: number;
}

function Differences({ label, offers, get, reference }: DifferencesProps) {
  if (offers.length === 0) {
    return <p className="mt-4 border-t pt-4 text-sm">填好上方的 Offer，這裡會顯示差額。</p>;
  }
  return (
    <dl className="mt-4 space-y-2 border-t pt-4 text-sm tabular-nums">
      {offers.map((offer) => (
        <div key={offer.id} className="flex justify-between gap-4">
          <dt className="min-w-0 break-words">
            「{offer.name}」的{label}相差（元）
          </dt>
          <dd className="shrink-0 text-right font-semibold">
            <Difference value={get(offer)} reference={reference} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function LookupStatus({ error }: { error?: string }) {
  return (
    <p role="status" className="text-sm text-muted-foreground">
      {error ?? '查詢中…'}
    </p>
  );
}

/** 依 key 查一筆資料；換 key 後才回來的舊結果會被忽略。load 必須是固定的函式。 */
function useLookup<K, T>(key: K, load: (key: K) => Promise<T>): { data?: T; error?: string } {
  const [state, setState] = useState<{ key: K; data?: T; error?: string }>();

  useEffect(() => {
    let stale = false;
    load(key).then(
      (data) => !stale && setState({ key, data }),
      (error: unknown) => !stale && setState({ key, error: readableError(error) }),
    );
    return () => {
      stale = true;
    };
  }, [key, load]);

  return state?.key === key ? state : {};
}

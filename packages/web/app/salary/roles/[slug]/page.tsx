import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Landmark, PenLine, Scale } from 'lucide-react';
import type { RoleDetail } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { OfficialSourceNote } from '@/components/blocks/OfficialDataCard';
import { PageHeader } from '@/components/blocks/PageHeader';
import { SampleNotice } from '@/components/blocks/SampleNotice';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { StatCard } from '@/components/blocks/StatCard';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { formatMoney, formatWan } from '@/lib/format';
import { OTHER_ROLE_SLUG } from '@/lib/roles';

type Props = { params: Promise<{ slug: string }> };

async function getRole(params: Props['params']): Promise<RoleDetail> {
  const { slug } = await params;
  const role =
    /^[a-z0-9-]+$/.test(slug) && slug !== OTHER_ROLE_SLUG
      ? await getForVisitor<RoleDetail>(`/roles/${slug}`)
      : null;
  return role ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name } = await getRole(params);
  return {
    title: `${name}薪資`,
    description: `${name}的網友投稿薪資統計，以及勞動部相關職類在各行業的薪資。`,
  };
}

export default async function RolePage({ params }: Props) {
  const role = await getRole(params);

  return (
    <>
      <PageHeader
        hall="salary"
        title={`${role.name}薪資`}
        description={role.aliases.length > 0 && `也叫：${role.aliases.join('、')}`}
        actions={
          <>
            <Button asChild>
              <Link href="/share?from=salary">
                <PenLine /> 匿名分享薪資
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/salary/offer">
                <Scale /> 比較 Offer
              </Link>
            </Button>
          </>
        }
      />
      <Container className="space-y-14 py-8 md:py-12">
        <CommunitySection role={role} />
        <OfficialSection role={role} />
        <p className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold text-primary [&_a]:underline-offset-4 [&_a:hover]:underline">
          <Link href={`/interview?role=${role.slug}`}>
            {role.interviewCount > 0
              ? `看 ${role.interviewCount} 篇${role.name}面試心得`
              : `到面試館看${role.name}面試心得`}
          </Link>
          {role.hasPrep && <Link href={`/interview/roles/${role.slug}`}>準備{role.name}面試</Link>}
        </p>
      </Container>
    </>
  );
}

function CommunitySection({ role: { name, salaryStats: stats, salaryEstimate } }: { role: RoleDetail }) {
  const { medianTotalAnnual, medianGuaranteedAnnual, medianBaseMonthly, p25TotalAnnual, p75TotalAnnual } = stats;
  return (
    <section>
      <SectionHeader
        title="網友投稿"
        description="投稿者自行填寫，人工審核後計入，但沒有查驗薪資文件。每位網友只計最近年度的一筆。"
      />
      {medianTotalAnnual === null && (
        <SampleNotice required={stats.required} subject={`${name}的薪資中位數`} shareFrom="salary" />
      )}
      {salaryEstimate && (
        <StatCard
          className="mt-4"
          label="年薪推估（站方推估，不是網友投稿）"
          value={`約 ${formatWan(salaryEstimate.annual)}`}
          hint={`用勞動部 ${salaryEstimate.year} 年各行業的平均全年薪資，依受僱人數加權算出。包含各種年資，新人通常會比較低。各行業明細與來源在下方。`}
        />
      )}
      {medianTotalAnnual !== null && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="總年薪中位數" value={formatWan(medianTotalAnnual)} hint="含獎金、分紅與股票" />
            {medianGuaranteedAnnual !== null && (
              <StatCard label="保障年薪中位數" value={formatWan(medianGuaranteedAnnual)} hint="底薪加保障年終" />
            )}
            {medianBaseMonthly !== null && (
              <StatCard label="月底薪中位數" value={formatMoney(medianBaseMonthly)} />
            )}
            {p25TotalAnnual !== null && p75TotalAnnual !== null && (
              <StatCard
                label="中間一半的人，總年薪"
                value={`${formatWan(p25TotalAnnual)} – ${formatWan(p75TotalAnnual)}`}
                hint="第 25 到第 75 百分位數"
              />
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            來自 {stats.contributors} 位網友。{p25TotalAnnual === null && '人數還少，所以只取較粗的約數；滿 5 位會再顯示分布範圍。'}
          </p>
        </>
      )}
    </section>
  );
}

function OfficialSection({ role: { name, official } }: { role: RoleDetail }) {
  if (!official) {
    return (
      <section>
        <SectionHeader title="勞動部調查" />
        <EmptyState
          icon={<Landmark />}
          title="沒有相符的職類"
          description={`勞動部的職類別薪資調查沒有和「${name}」意思相符的職類，所以這裡不放相近但不同的數字。`}
        />
      </section>
    );
  }

  const { occupation, year, industries } = official;
  const highest = Math.max(...industries.map((row) => row.monthlyRegular));
  return (
    <section>
      <SectionHeader
        title="勞動部調查：各行業薪資"
        description={
          <>
            對應的職類是「{occupation}」，範圍可能比「{name}」更廣。金額是各行業的平均。月經常性薪資是 7 月固定領到的本薪、津貼與獎金，不含加班費與年終；和上方網友投稿的算法不同，不能直接相減。
          </>
        }
      />
      <table className="w-full border-t text-sm">
        <caption className="sr-only">
          {year} 年「{occupation}」在各行業的平均月經常性薪資，由高到低
        </caption>
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground [&>th]:py-3 [&>th]:align-bottom [&>th]:font-semibold">
            <th scope="col">行業</th>
            <th scope="col" className="pl-3 text-right md:w-1/3 md:text-left">
              平均月經常性薪資（{year} 年 7 月）
            </th>
            <th scope="col" className="hidden pl-3 text-right sm:table-cell">
              平均全年薪資（{year - 1} 年）
            </th>
            <th scope="col" className="hidden pl-3 text-right md:table-cell">
              受僱人數
            </th>
          </tr>
        </thead>
        <tbody>
          {industries.map(({ industry, monthlyRegular, annual, employees }) => (
            <tr key={industry} className="border-b [&>*]:py-3">
              <th scope="row" className="text-left font-medium">
                {industry}
              </th>
              <td className="pl-3 tabular-nums">
                <div className="flex flex-col items-end gap-1.5 md:flex-row-reverse md:items-center md:gap-3">
                  <span className="whitespace-nowrap font-semibold md:w-24 md:text-right">
                    {formatMoney(monthlyRegular)}
                  </span>
                  {/* 長條只是輔助比較，數字已在旁邊，讀屏不需再念 */}
                  <span aria-hidden className="block w-24 sm:w-32 md:w-auto md:flex-1">
                    <span
                      className="ml-auto block h-2 rounded-l-[4px] bg-primary md:ml-0 md:rounded-l-none md:rounded-r-[4px]"
                      style={{ width: `${(monthlyRegular / highest) * 100}%` }}
                    />
                  </span>
                </div>
                {annual !== null && (
                  <span className="mt-1 block text-right text-xs text-muted-foreground sm:hidden">
                    {year - 1} 年平均全年 {formatWan(annual)}
                  </span>
                )}
              </td>
              <td className="hidden whitespace-nowrap pl-3 text-right tabular-nums sm:table-cell">
                {annual === null ? '—' : formatWan(annual)}
              </td>
              <td className="hidden whitespace-nowrap pl-3 text-right tabular-nums md:table-cell">
                {employees === null ? '—' : `${employees.toLocaleString('zh-TW')} 人`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3">
        <OfficialSourceNote year={year} sources={['MOL']} />
      </div>
    </section>
  );
}

import Link from 'next/link';
import type { CompanyDepartments, RoleItem } from '@careerpilot/shared';
import { ExternalLink } from '@/components/blocks/ExternalLink';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { Badge } from '@/components/ui/badge';
import { getForVisitor } from '@/lib/backend';
import { formatDate } from '@/lib/format';

export async function Departments({ departments }: { departments: CompanyDepartments | null }) {
  if (!departments) return null;
  const { status, asOf, readAt, sourceUrl, note, groups } = departments;
  const historical = status === 'HISTORICAL';
  const roles = await getForVisitor<RoleItem[]>('/roles');
  const prepared = new Set(roles?.filter(({ hasPrep }) => hasPrep).map(({ slug }) => slug));
  return (
    <section>
      <SectionHeader
        title="公司部門"
        description="整家公司的部門，名稱取自下方來源，類別由編輯歸納。同一個部門可能出現在多個類別。"
        action={
          historical && (
            <Badge variant="warning">{asOf ? `${formatDate(asOf)} ` : '歷史'}資料，可能已改組</Badge>
          )
        }
      />
      <ul className="divide-y rounded-[var(--radius-lg)] border bg-card">
        {groups.map(({ category, departments: names, relatedRoles }) => (
          <li
            key={category?.code ?? 'none'}
            className="grid gap-2.5 px-5 py-4 md:grid-cols-[13rem_1fr] md:gap-6"
          >
            <h3 className="text-sm font-semibold md:pt-1">{category?.name ?? '未歸類'}</h3>
            {/* 桌面版把相關職務放在同一行右側，展開後才換行 */}
            <div className="min-w-0 md:flex md:flex-wrap md:gap-x-6">
              <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5">
                {names.map((name) => (
                  <li key={name} className="rounded-[var(--radius-sm)] bg-muted px-2.5 py-1 text-sm">
                    {name}
                  </li>
                ))}
              </ul>
              {relatedRoles.length > 0 && (
                <details className="mt-2 text-sm md:mt-0 md:open:mt-2 md:open:w-full">
                  <summary className="w-fit cursor-pointer py-1 text-muted-foreground hover:text-foreground">
                    相關職務 {relatedRoles.length} 個
                  </summary>
                  <ul className="flex flex-wrap gap-x-4">
                    {relatedRoles.map(({ slug, name }) => (
                      <li key={slug}>
                        <Link
                          // 還沒有準備內容的職務連到薪資頁，不連到空頁
                          href={prepared.has(slug) ? `/interview/roles/${slug}` : `/salary/roles/${slug}`}
                          className="block py-1.5 font-semibold text-primary underline-offset-4 hover:underline"
                        >
                          {name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs leading-relaxed break-words text-muted-foreground">
        來源：
        <ExternalLink href={sourceUrl} className="underline underline-offset-2 hover:text-foreground">
          {new URL(sourceUrl).host}
        </ExternalLink>
        {note && `（${note}）`}。{asOf ? `資料日期 ${formatDate(asOf)}` : '來源未註明資料日期'}，
        {formatDate(readAt)} 讀取。
      </p>
    </section>
  );
}

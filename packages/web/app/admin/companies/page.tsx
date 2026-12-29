import type { Metadata } from 'next';
import Link from 'next/link';
import type { AdminCompany, IndustryItem, Paginated } from '@careerpilot/shared';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSearch } from '@/components/admin/AdminSearch';
import { AdminTable } from '@/components/admin/AdminTable';
import { CompanyActions, INDUSTRY_LIST_ID } from '@/components/admin/CompanyActions';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Pagination } from '@/components/blocks/Pagination';
import { Badge } from '@/components/ui/badge';
import { getAdminList, requireAdmin } from '@/lib/admin';
import { getPublic } from '@/lib/backend';
import { companyHref } from '@/lib/halls';
import { buildHref, choiceParam, pageParam, textParam, type SearchParams } from '@/lib/search-params';

export const metadata: Metadata = { title: '公司' };

const PATH = '/admin/companies';
const VIEWS = [undefined, 'PENDING', 'ACTIVE'] as const;
const VIEW_LABEL = { PENDING: '待審（網友新增）', ACTIVE: '已公開' };

export default async function AdminCompaniesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const params = await searchParams;
  const page = pageParam(params.page);
  const q = textParam(params.q);
  const status = choiceParam(params.status, ['ACTIVE', 'PENDING'] as const);
  const [list, industries] = await Promise.all([
    getAdminList<Paginated<AdminCompany>>(buildHref(PATH, { q, status, page }), PATH),
    getPublic<IndustryItem[]>('/companies/industries'),
  ]);

  return (
    <>
      <AdminHeader
        title="公司"
        description={`共 ${list.meta.total.toLocaleString('zh-TW')} 家`}
        tabs={VIEWS.map((view) => ({
          href: buildHref(PATH, { q, status: view }),
          label: view ? VIEW_LABEL[view] : '全部',
          active: view === status,
        }))}
      />
      <AdminSearch path={PATH} label="公司名稱、簡稱、統編或股票代號" q={q} keep={{ status }} />
      <datalist id={INDUSTRY_LIST_ID}>
        {industries?.map(({ name }) => <option key={name} value={name} />)}
      </datalist>
      {list.data.length > 0 ? (
        <AdminTable label="公司清單" columns={['公司', '統編', '產業', '狀態', '操作']}>
          {list.data.map((company) => (
            <tr key={company.id}>
              <td className="px-4 py-3">
                {company.status === 'ACTIVE' ? (
                  <Link href={companyHref(company.id)} className="font-semibold hover:underline">
                    {company.name}
                  </Link>
                ) : (
                  <span className="font-semibold">{company.name}</span>
                )}
                <span className="block text-xs text-muted-foreground">
                  {[company.shortName, company.stockCode, company.editedFields.length > 0 && '後台改過']
                    .filter(Boolean)
                    .join('・')}
                </span>
              </td>
              <td className="px-4 py-3 tabular-nums">{company.taxId ?? '－'}</td>
              <td className="px-4 py-3">{company.industry ?? '－'}</td>
              <td className="px-4 py-3">
                <Badge variant={company.status === 'ACTIVE' ? 'success' : 'warning'}>
                  {company.status === 'ACTIVE' ? '已公開' : '待審'}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <CompanyActions company={company} />
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="沒有符合的公司" />
      )}
      <Pagination meta={list.meta} pathname={PATH} params={{ q, status }} />
    </>
  );
}

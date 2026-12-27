export type Hall = 'interview' | 'salary';

export const HALLS: Record<Hall, { name: string; href: string }> = {
  interview: { name: '面試館', href: '/interview' },
  salary: { name: '薪資館', href: '/salary' },
};

/** 公司頁的分頁；面試、薪資的代號與館名一致 */
export type CompanyTab = Hall | 'workplace';

/** 公司頁網址；不帶 tab 即為總覽。 */
export function companyHref(id: number, tab?: CompanyTab): string {
  return tab ? `/companies/${id}?tab=${tab}` : `/companies/${id}`;
}

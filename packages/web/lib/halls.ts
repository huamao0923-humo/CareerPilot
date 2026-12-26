export type Hall = 'interview' | 'salary';

export const HALLS: Record<Hall, { name: string; href: string }> = {
  interview: { name: '面試館', href: '/interview' },
  salary: { name: '薪資館', href: '/salary' },
};

/** 公司頁網址；分頁代號與館名一致，不帶 tab 即為總覽。 */
export function companyHref(id: number, tab?: Hall): string {
  return tab ? `/companies/${id}?tab=${tab}` : `/companies/${id}`;
}

import type { Market, OfficialSalary } from '@careerpilot/shared';

/** 有政府公開薪資的市場 */
export type ListedMarket = Extract<Market, 'TWSE' | 'TPEX'>;
export const isListed = (market: Market | null): market is ListedMarket => market === 'TWSE' || market === 'TPEX';

export type OfficialSource = ListedMarket | 'MOL' | 'DGBAS' | 'TAIWANJOBS' | 'TAX_REGISTER' | 'QUOTA_LIST' | 'MOPS';

/** 政府開放資料的來源標示，頁尾與每一張官方數字卡共用。 */
export const OFFICIAL_SOURCES: Record<OfficialSource, { name: string; href: string }> = {
  TWSE: { name: '臺灣證券交易所 OpenAPI', href: 'https://openapi.twse.com.tw/' },
  TPEX: { name: '證券櫃檯買賣中心 OpenAPI', href: 'https://www.tpex.org.tw/openapi/' },
  MOL: { name: '勞動部職類別薪資調查', href: 'https://pswst.mol.gov.tw/psdn/' },
  DGBAS: { name: '主計總處全年總薪資統計', href: 'https://earnings.dgbas.gov.tw/' },
  MOPS: { name: '公開資訊觀測站薪資申報', href: 'https://mops.twse.com.tw/' },
  TAX_REGISTER: { name: '財政部全國營業（稅籍）登記資料集', href: 'https://data.gov.tw/dataset/9400' },
  QUOTA_LIST: { name: '勞動部身心障礙者定額進用不足額義務單位名單', href: 'https://data.gov.tw/dataset/177707' },
  TAIWANJOBS: { name: '勞動部台灣就業通職缺資料', href: 'https://data.gov.tw/dataset/44062' },
};

/** 單一公司薪資的來源；少數公司不在開放資料檔裡，改取自公開資訊觀測站 */
export const salarySource = ({ source }: OfficialSalary, market: ListedMarket): OfficialSource =>
  source === 'MOPS' ? 'MOPS' : market;

/** 多家上市櫃公司合計的薪資統計 */
export const LISTED_SALARY_SOURCES: OfficialSource[] = ['TWSE', 'TPEX', 'MOPS'];

export const OPEN_DATA_LICENSE = {
  name: '政府資料開放授權條款第 1 版',
  href: 'https://data.gov.tw/license',
};

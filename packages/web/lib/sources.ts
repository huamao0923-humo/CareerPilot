import type { Market, OfficialSalary } from '@careerpilot/shared';

/** 有政府公開薪資的市場 */
export type ListedMarket = Extract<Market, 'TWSE' | 'TPEX'>;
export const isListed = (market: Market | null): market is ListedMarket => market === 'TWSE' || market === 'TPEX';

export type OfficialSource = ListedMarket | 'MOL' | 'DGBAS' | 'TAIWANJOBS' | 'TAX_REGISTER' | 'QUOTA_LIST' | 'MOPS';

/** 政府開放資料的來源。數字旁用 short，完整名稱與用途列在 /sources。 */
export const OFFICIAL_SOURCES: Record<OfficialSource, { name: string; short: string; usedFor: string; href: string }> = {
  TWSE: { name: '臺灣證券交易所 OpenAPI', short: '證交所', usedFor: '上市公司基本資料與薪資', href: 'https://openapi.twse.com.tw/' },
  TPEX: { name: '證券櫃檯買賣中心 OpenAPI', short: '櫃買中心', usedFor: '上櫃公司基本資料與薪資', href: 'https://www.tpex.org.tw/openapi/' },
  MOL: { name: '勞動部職類別薪資調查', short: '勞動部', usedFor: '各職稱薪資', href: 'https://pswst.mol.gov.tw/psdn/' },
  DGBAS: { name: '主計總處全年總薪資統計', short: '主計總處', usedFor: '各縣市與各年齡層薪資', href: 'https://earnings.dgbas.gov.tw/' },
  MOPS: { name: '公開資訊觀測站薪資申報', short: '公開資訊觀測站', usedFor: '公司員工人數與少數公司薪資', href: 'https://mops.twse.com.tw/' },
  TAX_REGISTER: { name: '財政部全國營業（稅籍）登記資料集', short: '財政部', usedFor: '未上市公司登記資料', href: 'https://data.gov.tw/dataset/9400' },
  QUOTA_LIST: { name: '勞動部身心障礙者定額進用不足額義務單位名單', short: '勞動部不足額名單', usedFor: '公司清單的收錄範圍', href: 'https://data.gov.tw/dataset/177707' },
  TAIWANJOBS: { name: '勞動部台灣就業通職缺資料', short: '台灣就業通', usedFor: '職缺與公司清單的收錄範圍', href: 'https://data.gov.tw/dataset/44062' },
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

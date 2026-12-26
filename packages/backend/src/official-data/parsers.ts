import type { Market as AnyMarket } from '@careerpilot/shared';

/** 有公開薪資與公司主檔的市場 */
export type Market = Extract<AnyMarket, 'TWSE' | 'TPEX'>;

export type SourceRow = Record<string, unknown>;

export interface CompanyRow {
  stockCode: string;
  market: Market;
  name: string;
  shortName: string;
  taxId: string | null;
  industry: string;
  capital: number | null;
  address: string | null;
  websiteUrl: string | null;
  status: 'ACTIVE';
}

export interface SalaryRow {
  stockCode: string;
  year: number;
  averageAnnual: number | null;
  medianAnnual: number | null;
  medianChangePct: number | null;
}

export interface WageRow {
  year: number;
  industryCode: string;
  industry: string;
  occupation: string;
  employees: number | null;
  monthlyRegular: number;
  annual: number | null;
}

/** 證交所與櫃買中心共用的產業別代碼 */
const MARKET_INDUSTRIES: Record<string, string> = {
  '01': '水泥工業',
  '02': '食品工業',
  '03': '塑膠工業',
  '04': '紡織纖維',
  '05': '電機機械',
  '06': '電器電纜',
  '08': '玻璃陶瓷',
  '09': '造紙工業',
  '10': '鋼鐵工業',
  '11': '橡膠工業',
  '12': '汽車工業',
  '14': '建材營造業',
  '15': '航運業',
  '16': '觀光餐旅',
  '17': '金融保險業',
  '18': '貿易百貨業',
  '20': '其他業',
  '21': '化學工業',
  '22': '生技醫療業',
  '23': '油電燃氣業',
  '24': '半導體業',
  '25': '電腦及週邊設備業',
  '26': '光電業',
  '27': '通信網路業',
  '28': '電子零組件業',
  '29': '電子通路業',
  '30': '資訊服務業',
  '31': '其他電子業',
  '32': '文化創意業',
  '33': '農業科技業',
  '35': '綠能環保',
  '36': '數位雲端',
  '37': '運動休閒',
  '38': '居家生活',
  '80': '管理股票',
};

const NO_DATA = ['', '-', '---', 'N/A'];

/** 來源把部分罕用字寫成 &#33834; 這類數字編碼 */
function decodeText(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .trim();
}

/** 欄名去空白並確認必要欄位都在；來源改版時直接失敗，不匯入殘缺資料。 */
function readRow<K extends string>(
  row: SourceRow,
  columns: Record<K, string>,
): Record<K, string> {
  const trimmed = new Map(
    Object.entries(row).map(([key, value]) => [key.trim(), value]),
  );
  const entries = Object.entries<string>(columns).map(([field, column]) => {
    const value = trimmed.get(column);
    if (typeof value !== 'string') {
      throw new Error(`來源格式改變：缺少欄位「${column}」`);
    }
    return [field, decodeText(value)];
  });
  return Object.fromEntries(entries) as Record<K, string>;
}

export function parseNumber(value: string): number | null {
  if (NO_DATA.includes(value)) return null;
  const number = Number(value.replaceAll(',', ''));
  if (!Number.isFinite(number)) {
    throw new Error(`來源格式改變：無法辨識的數值「${value}」`);
  }
  return number;
}

/** 換算成元；0 元代表沒有資料，不是真的零薪資 */
function toDollars(value: string, unit: number): number | null {
  const number = parseNumber(value);
  if (number !== null && number < 0) {
    throw new Error(`來源格式改變：金額不可為負「${value}」`);
  }
  return number ? Math.round(number * unit) : null;
}

/** 民國年或西元年 → 西元年 */
export function parseYear(value: string): number {
  const number = parseNumber(value);
  const year = number !== null && number < 1000 ? number + 1911 : number;
  if (!year || !Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error(`來源格式改變：無法辨識的年度「${value}」`);
  }
  return year;
}

export function parseWebsite(value: string): string | null {
  if (!value) return null;
  try {
    const url = new URL(/^https?:/i.test(value) ? value : `http://${value}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.')
      ? url.href
      : null;
  } catch {
    return null;
  }
}

const COMPANY_COLUMNS = {
  TWSE: {
    stockCode: '公司代號',
    name: '公司名稱',
    shortName: '公司簡稱',
    taxId: '營利事業統一編號',
    industry: '產業別',
    capital: '實收資本額',
    address: '住址',
    website: '網址',
  },
  TPEX: {
    stockCode: 'SecuritiesCompanyCode',
    name: 'CompanyName',
    shortName: 'CompanyAbbreviation',
    taxId: 'UnifiedBusinessNo.',
    industry: 'SecuritiesIndustryCode',
    capital: 'Paidin.Capital.NTDollars',
    address: 'Address',
    website: 'WebAddress',
  },
} satisfies Record<Market, Record<string, string>>;

/** 存託憑證（簡稱以 -DR 結尾）不是公司本身，回傳 null。 */
export function parseCompany(
  row: SourceRow,
  market: Market,
): CompanyRow | null {
  const source = readRow(row, COMPANY_COLUMNS[market]);
  if (source.shortName.endsWith('-DR')) return null;
  const industry = MARKET_INDUSTRIES[source.industry];
  if (!industry) {
    throw new Error(`未知的產業別代碼「${source.industry}」，請更新對照表`);
  }
  if (!source.stockCode || !source.name) {
    throw new Error('來源格式改變：公司代號或名稱為空');
  }
  return {
    stockCode: source.stockCode,
    market,
    name: source.name,
    shortName: source.shortName,
    taxId: /^\d{8}$/.test(source.taxId) ? source.taxId : null,
    industry,
    capital: parseNumber(source.capital),
    address: source.address || null,
    websiteUrl: parseWebsite(source.website),
    status: 'ACTIVE',
  };
}

const SALARY_COLUMNS = {
  stockCode: '公司代號',
  year: '報告年度',
  average: '非擔任主管職務之全時員工薪資平均數(仟元/人)',
  median: '非擔任主管之全時員工薪資中位數(仟元/人)',
  medianChange: '非擔任主管職務之全時員工薪資中位數變動百分比',
};

/** 平均與中位數都沒有資料時回傳 null。 */
export function parseSalary(row: SourceRow): SalaryRow | null {
  const source = readRow(row, SALARY_COLUMNS);
  const averageAnnual = toDollars(source.average, 1000);
  const medianAnnual = toDollars(source.median, 1000);
  if (!averageAnnual && !medianAnnual) return null;
  return {
    stockCode: source.stockCode,
    year: parseYear(source.year),
    averageAnnual,
    medianAnnual,
    // 沒有中位數的公司，來源仍會填 0.00%
    medianChangePct:
      medianAnnual === null
        ? null
        : parseNumber(source.medianChange.replace(/%$/, '')),
  };
}

/** 只取行業大類；沒有月經常性薪資的職類回傳 null。 */
export function parseWage(
  row: SourceRow,
  industry: { code: string; name: string },
): WageRow | null {
  // 欄名含調查月份與年度，每年都會變，只比對固定的部分
  const column = (pattern: RegExp) =>
    Object.keys(row)
      .find((key) => pattern.test(key.trim()))
      ?.trim() ?? pattern.source;
  const source = readRow(row, {
    year: '年度',
    occupation: '職類別',
    industryCode: '行業別',
    employees: column(/受僱員工人數$/),
    monthly: column(/月經常性薪資（金額元）$/),
    annual: column(/全年薪資所得（金額萬元）$/),
  });
  if (source.industryCode !== `${industry.code}000000000`) return null;
  const monthlyRegular = toDollars(source.monthly, 1);
  if (monthlyRegular === null) return null;
  return {
    year: parseYear(source.year),
    industryCode: source.industryCode,
    industry: industry.name,
    occupation: source.occupation,
    employees: parseNumber(source.employees),
    monthlyRegular,
    annual: toDollars(source.annual, 10_000),
  };
}

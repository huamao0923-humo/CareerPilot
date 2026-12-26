import type { Market, SourceRow } from './parsers';

export const MARKET_SOURCES: Array<{
  market: Market;
  companiesUrl: string;
  salariesUrl: string;
  /** 可用筆數低於此值視為來源異常（2026-12：上市 1092 / 971、上櫃 903 / 841） */
  minCompanies: number;
  minSalaries: number;
}> = [
  {
    market: 'TWSE',
    companiesUrl: 'https://openapi.twse.com.tw/v1/opendata/t187ap03_L',
    salariesUrl: 'https://openapi.twse.com.tw/v1/opendata/t187ap46_L_5',
    minCompanies: 900,
    minSalaries: 800,
  },
  {
    market: 'TPEX',
    companiesUrl: 'https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O',
    salariesUrl: 'https://www.tpex.org.tw/openapi/v1/t187ap46_O_5',
    minCompanies: 750,
    minSalaries: 700,
  },
];

/** 勞動部職類別薪資調查：每個行業大類一個資料集 */
export const WAGE_DATASETS = [
  { id: 6648, code: 'B', name: '礦業及土石採取業' },
  { id: 41685, code: 'C', name: '製造業' },
  { id: 41686, code: 'D', name: '電力及燃氣供應業' },
  { id: 41687, code: 'E', name: '用水供應及污染整治業' },
  { id: 41688, code: 'F', name: '營建工程業' },
  { id: 41689, code: 'G', name: '批發及零售業' },
  { id: 41690, code: 'H', name: '運輸及倉儲業' },
  { id: 41691, code: 'I', name: '住宿及餐飲業' },
  { id: 41692, code: 'J', name: '出版影音及資通訊業' },
  { id: 41693, code: 'K', name: '金融及保險業' },
  { id: 41694, code: 'L', name: '不動產業' },
  { id: 41695, code: 'M', name: '專業、科學及技術服務業' },
  { id: 41696, code: 'N', name: '支援服務業' },
  { id: 41697, code: 'P', name: '教育業' },
  { id: 41698, code: 'Q', name: '醫療保健及社會工作服務業' },
  { id: 41699, code: 'R', name: '藝術、娛樂及休閒服務業' },
  { id: 41700, code: 'S', name: '其他服務業' },
];

/** 每個行業大類可用的職類數下限（2026-12 最少的是礦業 25 個） */
export const MIN_WAGES_PER_INDUSTRY = 20;

async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`${url} 回應 HTTP ${response.status}`);
  const text = await response.text();
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error(`${url} 回傳的不是 JSON`);
  }
}

export async function fetchRows(url: string): Promise<SourceRow[]> {
  const rows = await fetchJson(url);
  if (!Array.isArray(rows)) throw new Error(`${url} 回傳的不是陣列`);
  return rows as SourceRow[];
}

/** 勞動部的下載網址會變動，每次都從資料集說明取得 JSON 資源。 */
export async function fetchWageRows(datasetId: number): Promise<SourceRow[]> {
  const dataset = (await fetchJson(
    `https://apiservice.mol.gov.tw/OdService/rest/dataset/${datasetId}`,
  )) as {
    distribution?: Array<{
      resourceFormat: string;
      resourceDownloadUrl: string;
    }>;
  };
  const resource = dataset.distribution?.find(
    ({ resourceFormat }) => resourceFormat === 'JSON',
  );
  if (!resource) throw new Error(`勞動部資料集 ${datasetId} 沒有 JSON 資源`);
  return fetchRows(resource.resourceDownloadUrl);
}

import type {
  CompanyListItem,
  CompanySalaryEstimate,
} from '@careerpilot/shared';

// 算法與理由見 docs/SPEC.md「薪資推估」

/** 只列該行業受僱人數夠多的職類，避免出現製造業的護理師這類少數職務 */
export const MIN_EMPLOYEES = 1_000;
const MIN_PEERS = 5;
const MIN_RATIO = 0.5;
const MAX_RATIO = 2;
const STEP = 50_000;
/** 2024 年基本工資 27,470 × 12 = 329,640，無條件進位到 5 萬元。更新勞動部資料時要一起改 */
const LOWEST_ANNUAL = 350_000;

const ELECTRONICS = [
  '半導體業',
  '電子零組件業',
  '光電業',
  '電腦及週邊設備業',
  '其他電子業',
  '電機機械',
  '電器電纜',
];

/** 勞動部行業大類 → 證交所產業別。涵蓋多個大類的產業刻意不列，不推估 */
const LISTED_INDUSTRIES: Record<string, string[]> = {
  製造業: [
    ...ELECTRONICS,
    '化學工業',
    '塑膠工業',
    '橡膠工業',
    '紡織纖維',
    '食品工業',
    '鋼鐵工業',
    '汽車工業',
    '造紙工業',
    '水泥工業',
    '玻璃陶瓷',
  ],
  出版影音及資通訊業: ['資訊服務業'],
  批發及零售業: ['電子通路業', '貿易百貨業', '汽車銷售業'],
  金融及保險業: ['金融保險業'],
  運輸及倉儲業: ['航運業'],
  住宿及餐飲業: ['觀光餐旅'],
};

/** 產業別有對應，但本業明顯屬於其他行業大類的公司 */
export const OTHER_BUSINESS = [
  ...['2207', '2247'], // 汽車銷售：和泰車、汎德永業
  ...['2208', '6753', '2634', '2630', '2645'], // 造船、飛機製造與維修
  ...['2719', '2731', '2734', '2743', '2745', '5706', '6961'], // 旅行社
  ...['5701', '7760', '9943'], // 遊樂園、KTV
];

/** 只有這些產業才列的職務；勞動部的職類把它們和其他工程師合在一起 */
const ROLE_INDUSTRIES: Record<string, string[]> = {
  'ic-design-engineer': ['半導體業'],
  'hardware-engineer': ELECTRONICS,
  'electrical-engineer': ELECTRONICS,
  'firmware-engineer': ELECTRONICS,
};

/** 公司對應的行業大類，以及同一大類的證交所產業別；對應不到時為 null */
export function wageIndustry({
  industry,
  stockCode,
}: Pick<CompanyListItem, 'industry' | 'stockCode'>): {
  name: string;
  listed: string[];
} | null {
  if (!industry || (stockCode && OTHER_BUSINESS.includes(stockCode))) {
    return null;
  }
  const match = Object.entries(LISTED_INDUSTRIES).find(([, listed]) =>
    listed.includes(industry),
  );
  return match ? { name: match[0], listed: match[1] } : null;
}

export function hasRole(slug: string, industry: string | null): boolean {
  const industries = ROLE_INDUSTRIES[slug];
  return !industries || (industry !== null && industries.includes(industry));
}

/** 公司年薪中位數 ÷ 同一大類上市櫃公司的中位數 */
export function companyRatio(
  medianAnnual: number | null | undefined,
  peers: { medianAnnual: number | null; companies: number },
): number | null {
  if (!medianAnnual || !peers.medianAnnual || peers.companies < MIN_PEERS) {
    return null;
  }
  return medianAnnual / peers.medianAnnual;
}

/**
 * 從「和行業平均一樣」到「公司與同業的差距全部算進來」，至少抓上下一成，向外取到 5 萬元。
 * 差距超過兩倍時上限抓不準，只給下限。
 */
export function estimateRange(
  industryAnnual: number,
  ratio: number | null,
): CompanySalaryEstimate['rows'][number]['range'] {
  if (ratio === null || ratio < MIN_RATIO) return null;
  // 先取整數，避免浮點誤差多進一級
  const steps = (factor: number) => Math.round(industryAnnual * factor) / STEP;
  return {
    min: Math.max(
      Math.floor(steps(Math.min(ratio, 0.9))) * STEP,
      LOWEST_ANNUAL,
    ),
    max:
      ratio > MAX_RATIO ? null : Math.ceil(steps(Math.max(ratio, 1.1))) * STEP,
  };
}

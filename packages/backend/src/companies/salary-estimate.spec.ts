import {
  companyRatio,
  estimateRange,
  hasRole,
  wageIndustry,
} from './salary-estimate';

it.each([
  // 差距不到一成：抓上下各一成
  [1_000_000, 1, 900_000, 1_100_000],
  [1_000_000, 1.05, 900_000, 1_100_000],
  // 向外取整，兩邊都不會少於一成
  [531_000, 1, 450_000, 600_000],
  // 比同業高或低：從行業平均涵蓋到差距全部算進來
  [1_000_000, 1.44, 900_000, 1_450_000],
  [1_000_000, 0.7, 700_000, 1_100_000],
  // 邊界仍有上下限；超過兩倍只給下限
  [1_000_000, 0.5, 500_000, 1_100_000],
  [1_000_000, 2, 900_000, 2_000_000],
  [1_000_000, 2.01, 900_000, null],
  // 不低於基本工資
  [502_000, 0.5, 350_000, 600_000],
])('行業平均 %d、公司倍數 %d → %d 到 %s', (annual, ratio, min, max) => {
  expect(estimateRange(annual, ratio)).toEqual({ min, max });
});

it.each([null, 0.49])('公司倍數 %s 不推估', (ratio) => {
  expect(estimateRange(1_000_000, ratio)).toBeNull();
});

it('沒有中位數或同業不到 5 家時沒有倍數', () => {
  expect(companyRatio(750_000, { medianAnnual: 500_000, companies: 5 })).toBe(
    1.5,
  );
  expect(companyRatio(750_000, { medianAnnual: 500_000, companies: 4 })).toBe(
    null,
  );
  expect(companyRatio(750_000, { medianAnnual: null, companies: 0 })).toBe(
    null,
  );
  for (const median of [null, undefined]) {
    expect(companyRatio(median, { medianAnnual: 500_000, companies: 5 })).toBe(
      null,
    );
  }
});

it('只對應單一行業大類的產業，並排除本業不同的公司', () => {
  const name = (industry: string | null, stockCode: string | null = '0001') =>
    wageIndustry({ industry, stockCode })?.name ?? null;
  expect(name('半導體業')).toBe('製造業');
  expect(name('食品工業', null)).toBe('製造業');
  expect(name('金融保險業')).toBe('金融及保險業');
  expect(name('通信網路業')).toBeNull();
  expect(name('生技醫療業')).toBeNull();
  expect(name(null)).toBeNull();
  expect(name('觀光餐旅', '2707')).toBe('住宿及餐飲業');
  expect(name('觀光餐旅', '2731')).toBeNull();
});

it('電子類職務只列在電子類公司', () => {
  expect(hasRole('ic-design-engineer', '半導體業')).toBe(true);
  expect(hasRole('ic-design-engineer', '光電業')).toBe(false);
  expect(hasRole('electrical-engineer', '光電業')).toBe(true);
  expect(hasRole('electrical-engineer', '食品工業')).toBe(false);
  expect(hasRole('accountant', '食品工業')).toBe(true);
});

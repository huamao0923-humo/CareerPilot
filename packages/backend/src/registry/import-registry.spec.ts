import { COMPANY_SIZE_BANDS, MARKETS } from '../common/enums';
import { readRegistry } from './import-registry';

describe('正式的公司清冊檔案', () => {
  const companies = readRegistry();

  it('不匯入由不足額名單推估的規模', () => {
    expect(companies.some(({ size }) => size?.basis === 'QUOTA')).toBe(false);
    expect(companies.some(({ size }) => size?.basis === 'FILING')).toBe(true);
  });

  it('統一編號與公司代號都不重複，且涵蓋四種市場', () => {
    const taxIds = companies.map(({ taxId }) => taxId);
    expect(taxIds.every((id) => /^\d{8}$/.test(id))).toBe(true);
    expect(new Set(taxIds).size).toBe(taxIds.length);
    const codes = companies.flatMap(({ stockCode }) => stockCode ?? []);
    expect(new Set(codes).size).toBe(codes.length);
    expect(new Set(companies.map(({ market }) => market))).toEqual(
      new Set([...MARKETS, null]),
    );
    expect(companies.length).toBeGreaterThan(12_000);
  });

  it('規模級距與依據年月的格式正確', () => {
    const wrong = companies.filter(
      ({ size }) =>
        size &&
        !(
          COMPANY_SIZE_BANDS.includes(size.band) &&
          (size.basis === 'FILING' ? /^\d{4}$/ : /^\d{4}-\d{2}$/).test(
            size.asOf,
          )
        ),
    );
    expect(wrong).toEqual([]);
  });

  it('沒有股票代號的公司都有名稱、簡稱與資料庫放得下的長度', () => {
    const others = companies.filter(
      ({ market }) => market !== 'TWSE' && market !== 'TPEX',
    );
    const wrong = others.filter(
      ({ name, shortName, address, website }) =>
        !name ||
        !shortName ||
        shortName.length > 100 ||
        (address?.length ?? 0) > 300 ||
        (website?.length ?? 0) > 300,
    );
    expect(wrong).toEqual([]);
  });
});

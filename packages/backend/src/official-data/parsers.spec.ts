import { requireRows } from './import';
import {
  parseCompany,
  parseNumber,
  parseSalary,
  parseWage,
  parseWebsite,
  parseYear,
} from './parsers';

describe('數值與年度', () => {
  it.each(['', '-', '---', 'N/A'])('「%s」代表沒有資料', (value) => {
    expect(parseNumber(value)).toBeNull();
  });

  it('接受千分位與負數，其他文字直接失敗', () => {
    expect(parseNumber('1,234.5')).toBe(1234.5);
    expect(parseNumber('-0.8')).toBe(-0.8);
    expect(() => parseNumber('約五萬')).toThrow('無法辨識的數值');
  });

  it('民國年換算成西元年', () => {
    expect(parseYear('114')).toBe(2025);
    expect(parseYear('2025')).toBe(2025);
    expect(() => parseYear('')).toThrow();
    expect(() => parseYear('1151225')).toThrow();
  });
});

describe('parseCompany', () => {
  const row = {
    公司代號: '0001',
    ' 公司名稱 ': '測試甲股份有限公司',
    公司簡稱: '測試甲　',
    營利事業統一編號: '12345678',
    產業別: '24',
    實收資本額: '1000000',
    住址: '&#160;測試市&#28201;州路 1 號',
    網址: 'www.example.test',
  };

  it('整理欄名、產業別與網址，並還原數字編碼的字', () => {
    expect(parseCompany(row, 'TWSE')).toEqual({
      stockCode: '0001',
      market: 'TWSE',
      name: '測試甲股份有限公司',
      shortName: '測試甲',
      taxId: '12345678',
      industry: '半導體業',
      capital: 1_000_000,
      address: '測試市温州路 1 號',
      websiteUrl: 'http://www.example.test/',
      status: 'ACTIVE',
    });
  });

  it('略過存託憑證', () => {
    const receipt = { ...row, 公司簡稱: '測試甲-DR', 產業別: '91' };
    expect(parseCompany(receipt, 'TWSE')).toBeNull();
  });

  it('未知產業別或缺少欄位時失敗', () => {
    expect(() => parseCompany({ ...row, 產業別: '99' }, 'TWSE')).toThrow('99');
    expect(() => parseCompany(row, 'TPEX')).toThrow('缺少欄位');
  });
});

it('parseWebsite 只接受 http 與 https', () => {
  expect(parseWebsite('HTTPS://Example.test/a')).toBe('https://example.test/a');
  expect(parseWebsite('javascript:alert(1)')).toBeNull();
  expect(parseWebsite('無')).toBeNull();
  expect(parseWebsite('')).toBeNull();
});

describe('parseSalary', () => {
  const row = {
    公司代號: '0001',
    報告年度: '114',
    '非擔任主管職務之全時員工薪資平均數(仟元/人) ': '995',
    '非擔任主管之全時員工薪資中位數(仟元/人) ': '895',
    非擔任主管職務之全時員工薪資中位數變動百分比: '2.05%',
  };
  const MEDIAN = '非擔任主管之全時員工薪資中位數(仟元/人) ';

  it('仟元換算成元', () => {
    expect(parseSalary(row)).toEqual({
      stockCode: '0001',
      year: 2025,
      averageAnnual: 995_000,
      medianAnnual: 895_000,
      medianChangePct: 2.05,
    });
  });

  it('沒有中位數時，來源填的 0.00% 不算變動', () => {
    expect(
      parseSalary({
        ...row,
        [MEDIAN]: '',
        非擔任主管職務之全時員工薪資中位數變動百分比: '0.00%',
      }),
    ).toMatchObject({ medianAnnual: null, medianChangePct: null });
  });

  it('全部沒有資料時略過，欄名改變時失敗', () => {
    expect(
      parseSalary({
        ...row,
        '非擔任主管職務之全時員工薪資平均數(仟元/人) ': 'N/A',
        [MEDIAN]: 'N/A',
      }),
    ).toBeNull();
    const renamed: Record<string, string> = { ...row };
    delete renamed[MEDIAN];
    expect(() => parseSalary(renamed)).toThrow('缺少欄位');
  });
});

describe('parseWage', () => {
  const industry = { code: 'C', name: '製造業' };
  const row = {
    年度: '2025',
    職類別: '測試職類',
    行業別: 'C000000000',
    '7月底受僱員工人數': '265152',
    '7月經常性薪資（金額元）': '84598',
    '113年1月至113年12月全年薪資所得（金額萬元）': '151.5',
  };

  it('萬元換算成元', () => {
    expect(parseWage(row, industry)).toEqual({
      year: 2025,
      industryCode: 'C000000000',
      industry: '製造業',
      occupation: '測試職類',
      employees: 265_152,
      monthlyRegular: 84_598,
      annual: 1_515_000,
    });
  });

  it('略過行業細類與沒有月薪的職類', () => {
    expect(parseWage({ ...row, 行業別: 'C080000000' }, industry)).toBeNull();
    expect(
      parseWage({ ...row, '7月經常性薪資（金額元）': '---' }, industry),
    ).toBeNull();
  });

  it('單位改變時失敗', () => {
    const { '7月經常性薪資（金額元）': monthly, ...rest } = row;
    expect(() =>
      parseWage({ ...rest, '7月經常性薪資（金額仟元）': monthly }, industry),
    ).toThrow('缺少欄位');
  });
});

it('requireRows 在筆數過少時中止', () => {
  expect(requireRows('測試', [1, 2], 2)).toEqual([1, 2]);
  expect(() => requireRows('測試', [1], 2)).toThrow('只有 1 筆');
});

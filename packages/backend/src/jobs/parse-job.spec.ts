import { employerName, parseCsv, parseJob, withoutContacts } from './parse-job';

const RAW = {
  OCCU_DESC: '@作業員',
  COMPNAME: '測試股份有限公司',
  WK_TYPE: '全職',
  CJOB1_COUNT: '12',
  CJOB_NAME1: '生產製造',
  CJOB_NAME2: '其它機械操作員',
  CITYNAME: '臺中市西屯區',
  SALARYCD: '月薪',
  NT_L: '32000',
  NT_U: '38000',
  EXPERIENCE: '不拘',
  EDGRDESC: '高中職',
  URL_QUERY: 'https://job.taiwanjobs.gov.tw/detail?HIRE_ID=123',
  TRANDATE: '20261220',
  STOP_DATE: '20270110',
};
const TODAY = '2026-12-26';

describe('去除個人資料', () => {
  it.each([
    ['王小明', '個人雇主'],
    ['陳美玲', '個人雇主'],
    ['林家豪', '個人雇主'],
    ['歐陽美家', '個人雇主'],
    ['張陳美玲', '個人雇主'],
    ['', '個人雇主'],
    ['德豐行', '德豐行'],
    ['鈴蘭碗粿', '鈴蘭碗粿'],
    ['陳林商行', '陳林商行'],
    ['陳小姐', '個人雇主'],
    ['歐陽小明先生', '個人雇主'],
    ['化石先生股份有限公司', '化石先生股份有限公司'],
    ['清德寺', '清德寺'],
    ['小明小吃店(王小明)', '小明小吃店'],
    ['測試股份有限公司', '測試股份有限公司'],
  ])('雇主「%s」顯示為「%s」', (raw, shown) => {
    expect(employerName(raw)).toBe(shown);
  });

  it.each([
    ['業務助理 0912-345-678', '業務助理'],
    ['業務助理 (周休二日.速洽鍾小姐()', '業務助理 (周休二日'],
    [
      '行政助理(職場計畫職缺，意者請與某中心張小姐分機6504聯繫)',
      '行政助理(職場計畫職缺)',
    ],
    ['清潔員；意洽孫小姐免費制服', '清潔員免費制服'],
    ['會計小姐', '會計小姐'],
    ['司機 ０９１２.345.678', '司機'],
    ['司機 02-2345-6789 (早班)', '司機 (早班)'],
    ['店員 聯絡人：王小姐', '店員'],
    ['某大學護理系王小明老師誠徵助理', '某大學護理系老師誠徵助理'],
    // 薪資、日期與時段不是電話
    ['作業員 月薪30000-35000', '作業員 月薪30000-35000'],
    ['作業員 月薪35,000-40000', '作業員 月薪35,000-40000'],
    ['助理(2026-01-05起聘)', '助理(2026-01-05起聘)'],
    ['助理 計畫期間1150701-1151231', '助理 計畫期間1150701-1151231'],
    ['早班0800-1700', '早班0800-1700'],
  ])('職稱「%s」只留下「%s」', (raw, shown) => {
    expect(withoutContacts(raw)).toBe(shown);
  });
});

describe('職缺欄位', () => {
  it('轉成資料列，縣市統一用「台」並去掉職稱開頭的 @', () => {
    expect(parseJob(RAW, TODAY)).toMatchObject({
      id: '123',
      title: '作業員',
      city: '台中市',
      district: '西屯區',
      salaryType: 'MONTHLY',
      salaryMin: 32000,
      salaryMax: 38000,
      updatedOn: '2026-12-20',
      closesOn: '2027-01-10',
    });
  });

  it.each([
    ['已截止', { STOP_DATE: '20261225' }],
    ['超過 180 天沒更新', { TRANDATE: '20260101' }],
    ['不是台灣就業通的網址', { URL_QUERY: 'https://example.com/?HIRE_ID=1' }],
    ['計薪方式不認得', { SALARYCD: '年薪' }],
    ['沒有職稱也沒有小類', { OCCU_DESC: '@', CJOB_NAME2: '' }],
  ])('%s的職缺不收', (_, change) => {
    expect(parseJob({ ...RAW, ...change }, TODAY)).toBeNull();
  });

  it('來源沒寫職稱時用職務小類', () => {
    expect(parseJob({ ...RAW, OCCU_DESC: '' }, TODAY)?.title).toBe(
      '其它機械操作員',
    );
  });

  it('CSV 內文可以有逗號、換行與雙引號', () => {
    expect(
      parseCsv('\uFEFF"A（甲）","B（乙）"\r\n"1,2","他說""好""\n了"\r\n'),
    ).toEqual([{ A: '1,2', B: '他說"好"\n了' }]);
  });
});

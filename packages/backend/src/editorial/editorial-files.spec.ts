import { JOB_ROLES } from '../roles/job-roles.data';
import { DEPARTMENT_CATEGORIES } from './department-categories.data';
import {
  contentHash,
  type EditorialFiles,
  parseEditorialFiles,
  readEditorialFiles,
} from './editorial-files';

describe('正式的編輯內容檔案', () => {
  const { entries, skipped, problems } =
    parseEditorialFiles(readEditorialFiles());
  const known = new Set(JOB_ROLES.map(({ slug }) => slug));

  it('全部通過檢查，只略過沒有股票代號的公司', () => {
    expect(problems).toEqual([]);
    expect(new Set(entries.map(({ kind }) => kind)).size).toBe(5);
    expect(skipped.filter((label) => !/趨勢科技|Google/.test(label))).toEqual(
      [],
    );
  });

  it('內容與部門類別用到的職務都存在', () => {
    const slugs = [...entries, ...DEPARTMENT_CATEGORIES].flatMap(
      ({ roleSlugs }) => roleSlugs,
    );
    expect(slugs.length).toBeGreaterThan(0);
    expect(slugs.filter((slug) => !known.has(slug))).toEqual([]);
  });
});

describe('檢查匯入檔案', () => {
  const guide = (override: object = {}) => ({
    company: '測試公司',
    stockCode: '0001',
    audience: '一般應徵',
    steps: ['投遞', '面試'],
    assessments: [],
    replyTime: null,
    summary: '測試摘要',
    caution: null,
    sourceUrl: 'https://example.test/a',
    sourcePublisher: '測試來源',
    sourceDate: '2025-06',
    verifiedAt: '2026-01-31',
    ...override,
  });
  const parse = (guides: unknown[]) => {
    const files: EditorialFiles = {
      ...readEditorialFiles(),
      hiringGuides: { guides },
    };
    const { entries, problems } = parseEditorialFiles(files);
    return {
      guides: entries.filter(({ kind }) => kind === 'HIRING_GUIDE'),
      problems,
    };
  };

  it('只留下 payload 型別有的欄位', () => {
    const { guides, problems } = parse([guide({ reviewer: '某人', extra: 1 })]);
    expect(problems).toEqual([]);
    const { company, stockCode, ...payload } = guide();
    expect(guides).toEqual([
      {
        kind: 'HIRING_GUIDE',
        itemKey: '0001:一般應徵',
        stockCode,
        roleSlugs: [],
        payload,
        label: `招募流程第 1 筆（${company} 一般應徵）`,
      },
    ]);
  });

  it.each([
    [{ sourceUrl: 'javascript:alert(1)' }, 'sourceUrl 不是 http(s) 網址'],
    [{ sourceUrl: ' https://example.test' }, 'sourceUrl 不是 http(s) 網址'],
    [{ sourceUrl: 'https://' }, 'sourceUrl 不是 http(s) 網址'],
    [{ audience: '字'.repeat(500) }, '鍵值超過 500 字'],
    [{ summary: ' ' }, '缺少 summary'],
    [{ replyTime: undefined }, '缺少 replyTime'],
    [{ sourceDate: '2025-13' }, 'sourceDate 不是 YYYY-MM 月份'],
    [{ verifiedAt: '2026-02-30' }, 'verifiedAt 不是 YYYY-MM-DD 日期'],
    [{ assessments: '測驗' }, '缺少 assessments'],
    [{ steps: [] }, 'steps 是空的'],
  ])('拒絕 %o', (override, message) => {
    const { guides, problems } = parse([guide(override)]);
    expect(guides).toEqual([]);
    expect(problems).toEqual([expect.stringContaining(message)]);
  });

  it('列出每一筆有問題的項目，包含重複的鍵與非物件', () => {
    const { problems } = parse([
      guide(),
      guide({ summary: '重複' }),
      null,
      guide({ audience: '校園招募', sourceUrl: 'ftp://example.test' }),
    ]);
    expect(problems).toEqual([
      '招募流程第 2 筆（測試公司 一般應徵）：鍵值重複「0001:一般應徵」',
      '招募流程第 3 筆（）：格式不是物件',
      '招募流程第 4 筆（測試公司 校園招募）：sourceUrl 不是 http(s) 網址',
    ]);
  });

  it('空的清單視為錯誤', () => {
    expect(parse([]).problems).toEqual(['招募流程：guides 是空的']);
  });

  it('公司重點：個別公司的整理日期優先於檔案日期，沒有代號時用統一編號', () => {
    const company = {
      stockCode: '0001',
      notes: [
        {
          topic: 'SALARY',
          title: '標題',
          body: '內文',
          sources: [{ name: '來源', url: 'https://example.test' }],
          evidence: '原句',
        },
      ],
    };
    const { entries, problems } = parseEditorialFiles({
      ...readEditorialFiles(),
      companyNotes: {
        writtenAt: '2026-01-01',
        companies: [
          company,
          {
            ...company,
            stockCode: null,
            taxId: '12345678',
            writtenAt: '2026-02-02',
          },
        ],
      },
    });
    expect(problems).toEqual([]);
    expect(
      entries
        .filter(({ kind }) => kind === 'COMPANY_NOTES')
        .map(({ itemKey, payload }) => [
          itemKey,
          (payload as { writtenAt: string }).writtenAt,
        ]),
    ).toEqual([
      ['0001', '2026-01-01'],
      ['12345678', '2026-02-02'],
    ]);
  });

  it('拒絕不存在的部門類別', () => {
    const { problems } = parseEditorialFiles({
      ...readEditorialFiles(),
      departments: {
        companies: [
          {
            companyName: '測試公司',
            stockCode: '0001',
            status: 'CURRENT',
            asOf: null,
            readAt: '2026-01-01',
            sourceUrl: 'https://example.test',
            note: null,
            departments: [
              { name: '智權處', categories: ['XXX'], needsReview: false },
            ],
          },
        ],
      },
    });
    expect(problems).toEqual([
      '部門第 1 筆（測試公司）：categories 不接受「XXX」',
    ]);
  });
});

describe('contentHash', () => {
  const base = {
    payload: { a: 1, nested: [{ x: '甲', y: null }] },
    companyId: 1,
    roleSlugs: ['r1'],
  };

  it('與欄位順序無關', () => {
    expect(
      contentHash({
        roleSlugs: ['r1'],
        companyId: 1,
        payload: { nested: [{ y: null, x: '甲' }], a: 1 },
      }),
    ).toBe(contentHash(base));
  });

  it.each([
    { payload: { ...base.payload, a: 2 } },
    { payload: { a: 1, nested: [{ x: '乙', y: null }] } },
    { companyId: 2 },
    { companyId: null },
    { roleSlugs: ['r1', 'r2'] },
  ])('內容、公司或職務改變就不同 %o', (override) => {
    expect(contentHash({ ...base, ...override })).not.toBe(contentHash(base));
  });
});

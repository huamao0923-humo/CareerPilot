import type { JobItem, JobMap, Paginated } from '@careerpilot/shared';
import { saveJobs } from '../src/jobs/import-jobs';
import type { JobRow } from '../src/jobs/parse-job';
import { createTestApp, type TestApp } from './test-app';

/** 太久沒更新的職缺不列出，日期要跟著今天走 */
const daysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

const job = (id: string, change: Partial<JobRow> = {}): JobRow => ({
  id,
  title: '測試職缺',
  employer: '測試公司',
  partTime: false,
  categoryCode: '12',
  category: '生產製造',
  city: '台中市',
  district: '西屯區',
  salaryType: 'MONTHLY',
  salaryMin: 32_000,
  salaryMax: null,
  experience: '不拘',
  education: '高中職',
  url: `https://job.taiwanjobs.gov.tw/detail?HIRE_ID=${id}`,
  updatedOn: daysAgo(10),
  closesOn: null,
  ...change,
});
const path = (base: string, params: Record<string, string>) =>
  `${base}?${new URLSearchParams(params)}`;

describe('職缺（e2e）', () => {
  let t: TestApp;
  const get = async <T>(url: string): Promise<T> =>
    (await t.send('get', url).expect(200)).body as T;

  beforeAll(async () => {
    t = await createTestApp();
    await saveJobs(t.db.manager, [
      job('1'),
      job('2', { district: null, title: '臺灣_100%業務' }),
      job('3', { district: '北區', categoryCode: '05', category: '業務' }),
      job('4', {
        city: '台東縣',
        district: '台東市',
        employer: '個人雇主',
        updatedOn: daysAgo(5),
      }),
      job('5', { closesOn: '2020-01-01' }),
      job('6', { updatedOn: daysAgo(200) }),
    ]);
  }, 60_000);
  afterAll(() => t.app.close());

  it('全台依縣市統計，過期與太久沒更新的不算', async () => {
    const map = await get<JobMap>('/jobs/map');
    expect(map).toMatchObject({
      total: 4,
      unspecified: 0,
      areas: [
        { name: '台中市', jobs: 3 },
        { name: '台東縣', jobs: 1 },
      ],
      categories: [
        { code: '05', name: '業務', jobs: 1 },
        { code: '12', name: '生產製造', jobs: 3 },
      ],
    });
    expect(map.importedAt).not.toBeNull();
  });

  it('指定縣市後依鄉鎮市區統計，沒寫到區的另外計算', async () => {
    const map = await get<JobMap>(path('/jobs/map', { city: '台中市' }));
    expect(map.total).toBe(3);
    expect(map.unspecified).toBe(1);
    // 沒有職缺的職類也列出，選單才不會變空白
    const taitung = await get<JobMap>(path('/jobs/map', { city: '台東縣' }));
    expect(taitung.categories).toEqual([
      { code: '05', name: '業務', jobs: 0 },
      { code: '12', name: '生產製造', jobs: 1 },
    ]);
    expect(map.areas.map(({ name }) => name).sort()).toEqual([
      '北區',
      '西屯區',
    ]);
  });

  it('地圖與列表套用同一組條件，筆數一致', async () => {
    const queries: Array<Record<string, string>> = [
      { city: '台中市', category: '12' },
      { q: '台灣_100%' },
      { q: '測試公司', category: '05' },
    ];
    for (const query of queries) {
      const map = await get<JobMap>(path('/jobs/map', query));
      const list = await get<Paginated<JobItem>>(path('/jobs', query));
      expect(list.meta.total).toBe(map.total);
      expect(map.total).toBeGreaterThan(0);
    }
    const list = await get<Paginated<JobItem>>(
      path('/jobs', { city: '台中市', district: '北區' }),
    );
    expect(list.data.map(({ id }) => id)).toEqual(['3']);
  });

  it('個人雇主排在公司後面，即使比較新', async () => {
    const { data } = await get<Paginated<JobItem>>('/jobs');
    expect(data.map(({ id }) => id)).toEqual(['3', '2', '1', '4']);
  });

  it('萬用字元當成一般文字搜尋', async () => {
    const list = await get<Paginated<JobItem>>(path('/jobs', { q: '%' }));
    expect(list.data.map(({ id }) => id)).toEqual(['2']);
    await t.send('get', '/jobs?q=%00&district=%00').expect(200);
  });

  it('不接受不存在的縣市與職類格式', async () => {
    await t.send('get', path('/jobs', { city: '火星市' })).expect(400);
    await t.send('get', path('/jobs/map', { category: 'abc' })).expect(400);
  });

  it('匯入筆數驟降時中止，保留原資料', async () => {
    await expect(saveJobs(t.db.manager, [job('9')])).rejects.toThrow(
      '已中止並保留原資料',
    );
    expect((await get<JobMap>('/jobs/map')).total).toBe(4);
  });

  it('總數看起來正常，但有縣市消失一半以上時也中止', async () => {
    const jobs = (city: string, count: number, from: number) =>
      Array.from({ length: count }, (_, i) =>
        job(String(from + i), { city, district: null }),
      );
    await saveJobs(t.db.manager, [
      ...jobs('桃園市', 100, 1000),
      ...jobs('台北市', 400, 2000),
    ]);
    await expect(
      saveJobs(t.db.manager, jobs('台北市', 400, 2000)),
    ).rejects.toThrow('桃園市');
    expect((await get<JobMap>('/jobs/map')).total).toBe(500);

    // 人工確認後可以放行，但完全沒有資料時一律中止
    await saveJobs(t.db.manager, jobs('台北市', 100, 2000), true);
    expect((await get<JobMap>('/jobs/map')).total).toBe(100);
    await expect(saveJobs(t.db.manager, [], true)).rejects.toThrow('已中止');
  });
});

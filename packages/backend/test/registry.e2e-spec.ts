import type {
  CompanyDetail,
  CompanyListItem,
  IndustryItem,
  Paginated,
} from '@careerpilot/shared';
import {
  importRegistry,
  type RegistryCompany,
} from '../src/registry/import-registry';
import { createTestApp, type TestApp } from './test-app';

const unlisted = (
  override: Partial<RegistryCompany> = {},
): RegistryCompany => ({
  taxId: '10000003',
  stockCode: null,
  market: null,
  name: '測試丙股份有限公司',
  shortName: '測試丙',
  industry: '觀光餐旅',
  capital: 5_000_000,
  address: '測試市測試路 1 號',
  website: null,
  size: { band: '67-199', basis: 'QUOTA', asOf: '2026-08' },
  ...override,
});
const registry = (): RegistryCompany[] => [
  {
    taxId: '10000001',
    stockCode: '0001',
    market: 'TWSE',
    name: '清冊裡的舊名稱',
    size: { band: '5000+', basis: 'FILING', asOf: '2025' },
  },
  {
    taxId: '10000009',
    stockCode: '0009',
    market: 'TPEX',
    name: '尚未匯入的上櫃公司',
    size: null,
  },
  unlisted({
    taxId: '10000002',
    stockCode: '0002',
    market: 'EMERGING',
    name: '測試乙股份有限公司',
    shortName: '測試乙',
    size: null,
    website: 'www.example.test',
  }),
  unlisted(),
];

describe('公司清冊（e2e）', () => {
  let t: TestApp;
  const run = (companies = registry()) =>
    t.db.transaction((manager) => importRegistry(manager, companies));
  const get = async <T>(path: string): Promise<T> =>
    (await t.send('get', encodeURI(path)).expect(200)).body as T;
  const row = async (taxId: string) => {
    const [found] = await t.db.query<Array<Record<string, unknown>>>(
      `SELECT id, name, "stockCode", market, status, "sizeBand", "sizeAsOf", "websiteUrl"
       FROM companies WHERE "taxId" = $1`,
      [taxId],
    );
    return found;
  };

  beforeAll(async () => {
    t = await createTestApp();
  });
  beforeEach(async () => {
    await t.db.query('DELETE FROM companies');
    await t.db.query(
      `INSERT INTO companies (name, "shortName", "taxId", "stockCode", market, industry, status)
       VALUES ('測試甲股份有限公司', '測試甲', '10000001', '0001', 'TWSE', '半導體業', 'ACTIVE')`,
    );
  });
  afterAll(() => t.app.close());

  it('新增非上市櫃公司，上市櫃只補規模，重複匯入結果相同', async () => {
    expect(await run()).toEqual({
      added: 2,
      updated: 0,
      sized: 2,
      missingListed: 1,
    });
    expect(await row('10000001')).toMatchObject({
      name: '測試甲股份有限公司',
      sizeBand: '5000+',
    });
    expect(await row('10000002')).toMatchObject({
      stockCode: '0002',
      market: 'EMERGING',
      websiteUrl: 'http://www.example.test/',
      sizeBand: null,
    });
    expect(await run()).toEqual({
      added: 0,
      updated: 2,
      sized: 2,
      missingListed: 1,
    });
  });

  it('網友新增過的同名公司沿用同一筆，並轉為公開', async () => {
    const [{ id }] = await t.db.query<[{ id: number }]>(
      `INSERT INTO companies (name) VALUES ('測試丙股份有限公司') RETURNING id`,
    );
    expect(await run()).toMatchObject({ added: 1, updated: 1 });
    expect(await row('10000003')).toMatchObject({ id, status: 'ACTIVE' });
  });

  it('興櫃公司上市櫃之後，不被清冊改回去', async () => {
    await run();
    await t.db.query(
      `UPDATE companies SET market = 'TPEX', name = '新名稱' WHERE "taxId" = '10000002'`,
    );
    await run();
    expect(await row('10000002')).toMatchObject({
      market: 'TPEX',
      name: '新名稱',
    });
  });

  it('管理員在後台改過的欄位，重新匯入不會覆蓋', async () => {
    await run();
    const { accessToken: token } = await t.signupAdmin('registryadmin');
    const { id } = await row('10000002');
    await t
      .send('patch', `/admin/companies/${String(id)}`, { token })
      .send({ industry: '機械五金業', websiteUrl: '' })
      .expect(200);
    await run(
      registry().map((company) =>
        company.taxId === '10000002'
          ? { ...company, shortName: '清冊的新簡稱' }
          : company,
      ),
    );
    const [saved] = await t.db.query<unknown[]>(
      `SELECT industry, "websiteUrl", "shortName" FROM companies WHERE id = $1`,
      [id],
    );
    expect(saved).toEqual({
      industry: '機械五金業',
      websiteUrl: null,
      shortName: '清冊的新簡稱',
    });
  });

  it('離開清冊的公司保留，但清掉舊的規模', async () => {
    await run();
    await run(registry().filter(({ taxId }) => taxId !== '10000003'));
    expect(await row('10000003')).toMatchObject({
      status: 'ACTIVE',
      sizeBand: null,
      sizeAsOf: null,
    });
  });

  it.each([
    [[unlisted({ taxId: '00000000' })]],
    [[unlisted({ taxId: '123' })]],
    [[unlisted(), unlisted({ name: '重複統編' })]],
  ])('統編有誤或重複時整批不匯入', async (companies) => {
    await expect(run(companies)).rejects.toThrow('沒有匯入任何資料');
    expect(await row('10000003')).toBeUndefined();
  });

  it('公司頁回傳規模；listed=1 只列上市櫃', async () => {
    await run();
    const id = (await row('10000003')).id as number;
    expect(await get<CompanyDetail>(`/companies/${id}`)).toMatchObject({
      market: null,
      size: { band: '67-199', basis: 'QUOTA', asOf: '2026-08' },
    });
    const emerging = (await row('10000002')).id as number;
    expect(
      (await get<CompanyDetail>(`/companies/${emerging}`)).size,
    ).toBeNull();

    const names = async (query: string) =>
      (await get<Paginated<CompanyListItem>>(`/companies${query}`)).data.map(
        ({ shortName }) => shortName,
      );
    expect((await names('')).sort()).toEqual(['測試丙', '測試乙', '測試甲']);
    expect(await names('?listed=1')).toEqual(['測試甲']);
    expect(
      (await get<Paginated<CompanyListItem>>('/companies?listed=1')).meta.total,
    ).toBe(1);
    expect(await get<IndustryItem[]>('/companies/industries?listed=1')).toEqual(
      [{ name: '半導體業', companies: 1 }],
    );
    expect(await get<IndustryItem[]>('/companies/industries')).toHaveLength(2);
    await t.send('get', '/companies?listed=0').expect(400);
  });
});

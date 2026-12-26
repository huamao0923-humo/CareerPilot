import type { EntityManager } from 'typeorm';
import { CITIES, CITY_CODES } from './cities';
import { JobOpening } from './job-opening.entity';
import { type JobRow, parseCsv, parseJob, type RawJob } from './parse-job';

const ENDPOINT =
  'https://free.taiwanjobs.gov.tw/webservice_taipei/webservice.ashx';
/** 來源單次最多回傳 1,000 筆 */
const MAX_ROWS = 1000;
const CONCURRENCY = 3;
const PAUSE_MS = 200;
const CATEGORY_CODES = Array.from({ length: 22 }, (_, i) =>
  String(i + 1).padStart(2, '0'),
);
/** 新資料少於上次的這個比例時，視為來源異常 */
const MIN_RATIO = 0.5;
/** 上次少於這個筆數的縣市起伏大，不單獨檢查 */
const MIN_CITY_JOBS = 100;
const INSERT_CHUNK = 1000;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJobs(city: string, jobno: string): Promise<RawJob[]> {
  const url = `${ENDPOINT}?${new URLSearchParams({ city, jobno, count: String(MAX_ROWS), T: 'CSV' })}`;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await pause(PAUSE_MS);
      return parseCsv(await res.text());
    } catch (error) {
      if (attempt === 3) {
        throw new Error(
          `台灣就業通讀取失敗（縣市 ${city}、職類 ${jobno}）：${error instanceof Error ? error.message : 'Unknown'}`,
        );
      }
      await pause(attempt * 3000);
    }
  }
}

/** 依縣市 × 職類分批下載；碰到上限時再依中類細分。 */
export async function fetchAllJobs(today: string): Promise<{
  jobs: JobRow[];
  truncated: string[];
}> {
  const tasks = CITIES.flatMap((city) =>
    CATEGORY_CODES.map((category) => ({ city, category })),
  );
  const byId = new Map<string, JobRow>();
  const truncated: string[] = [];
  const add = (rows: RawJob[]) => {
    for (const raw of rows) {
      const job = parseJob(raw, today);
      if (job) byId.set(job.id, job);
    }
  };

  const worker = async () => {
    for (let task = tasks.shift(); task; task = tasks.shift()) {
      const { city, category } = task;
      const rows = await fetchJobs(CITY_CODES[city], category);
      add(rows);
      if (rows.length < MAX_ROWS) continue;
      // 中類是職類加兩碼，目前只用到 01–04；不存在的代碼會回空結果
      for (let n = 1; n <= 9; n++) {
        const group = `${category}0${n}`;
        const part = await fetchJobs(CITY_CODES[city], group);
        add(part);
        if (part.length >= MAX_ROWS) truncated.push(`${city} ${group}`);
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return { jobs: [...byId.values()], truncated };
}

/**
 * 需在交易中執行；整批取代，已下架的職缺不會留著。
 * allowShrink：已人工確認來源真的大幅減少，跳過減量檢查；完全沒有資料時仍會中止。
 */
export async function saveJobs(
  manager: EntityManager,
  jobs: JobRow[],
  allowShrink = false,
): Promise<void> {
  const previous = await manager.count(JobOpening);
  if (
    jobs.length === 0 ||
    (!allowShrink && jobs.length < previous * MIN_RATIO)
  ) {
    throw new Error(
      `只取得 ${jobs.length} 筆職缺，上次有 ${previous} 筆，已中止並保留原資料`,
    );
  }
  // 來源對查不到的代碼回空結果而不是錯誤，整個縣市消失時總數未必看得出來
  const before = await manager.query<Array<{ city: string; count: number }>>(
    'SELECT city, count(*)::int AS count FROM job_openings GROUP BY 1',
  );
  const shrunk = before.filter(
    ({ city, count }) =>
      count >= MIN_CITY_JOBS &&
      jobs.filter((job) => job.city === city).length < count * MIN_RATIO,
  );
  if (!allowShrink && shrunk.length > 0) {
    throw new Error(
      `${shrunk.map(({ city }) => city).join('、')}的職缺少了一半以上，已中止並保留原資料`,
    );
  }
  await manager.query('DELETE FROM job_openings');
  const importedAt = new Date();
  for (let i = 0; i < jobs.length; i += INSERT_CHUNK) {
    await manager.insert(
      JobOpening,
      jobs.slice(i, i + INSERT_CHUNK).map((job) => ({ ...job, importedAt })),
    );
  }
}

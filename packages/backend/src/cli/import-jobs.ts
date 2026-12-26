import { taipeiToday } from '../common/taipei-time';
import { fetchAllJobs, saveJobs } from '../jobs/import-jobs';
import { runCli } from './run';

/** 確認來源真的大幅減少時：npm run import:jobs -- --allow-shrink */
const allowShrink = process.argv.includes('--allow-shrink');

runCli(async (db) => {
  console.log('正在讀取台灣就業通公開職缺，約需幾分鐘');
  const { jobs, truncated } = await fetchAllJobs(taipeiToday());
  await db.transaction((manager) => saveJobs(manager, jobs, allowShrink));
  console.log(`已匯入 ${jobs.length} 筆職缺`);
  if (truncated.length > 0) {
    console.warn(
      `以下分類超過來源單次上限，職缺不完整：${truncated.join('、')}`,
    );
  }
});

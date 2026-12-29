import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { importRegister } from '../registry/import-register';
import { runCli } from './run';

/** 等到真的開始讀才開檔：readline 在有人接收之前就送出的行會遺失 */
async function* readLines(file: string): AsyncGenerator<string> {
  yield* createInterface({ input: createReadStream(file) });
}

runCli(async (db) => {
  const file = process.argv[2];
  if (!file) throw new Error('用法：npm run import:register -- <稅籍公司.tsv>');
  const total = await db.transaction((manager) =>
    importRegister(manager, readLines(file)),
  );
  // 大量寫入後更新統計，查詢才會用到索引
  await db.query('ANALYZE registered_companies');
  console.log(`財政部登記公司 ${total} 家`);
});

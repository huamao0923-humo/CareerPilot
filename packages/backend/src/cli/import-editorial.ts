import { readEditorialFiles } from '../editorial/editorial-files';
import { importEditorial } from '../editorial/import-editorial';
import { runCli } from './run';

runCli(async (db) => {
  const files = readEditorialFiles();
  const { added, updated, unchanged, deleted, skipped } = await db.transaction(
    (manager) => importEditorial(manager, files),
  );
  console.log(
    `編輯內容：新增 ${added}、更新 ${updated}、未變 ${unchanged}、刪除 ${deleted}、略過 ${skipped.length}`,
  );
  if (skipped.length > 0) {
    console.warn(`略過沒有股票代號的公司：\n${skipped.join('\n')}`);
  }
});

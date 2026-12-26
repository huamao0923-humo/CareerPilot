import { importRegistry, readRegistry } from '../registry/import-registry';
import { runCli } from './run';

runCli(async (db) => {
  const companies = readRegistry();
  const { added, updated, sized, missingListed } = await db.transaction(
    (manager) => importRegistry(manager, companies),
  );
  console.log(
    `公司清冊 ${companies.length} 家：新增 ${added}、更新 ${updated}、有規模級距 ${sized}`,
  );
  if (missingListed > 0) {
    console.warn(
      `有 ${missingListed} 家上市櫃公司不在資料庫，請先執行 import:official`,
    );
  }
});

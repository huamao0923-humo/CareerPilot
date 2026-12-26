import { fetchOfficialData, saveOfficialData } from '../official-data/import';
import { runCli } from './run';

runCli(async (db) => {
  const data = await fetchOfficialData();
  const { skippedSalaries } = await db.transaction((manager) =>
    saveOfficialData(manager, data),
  );
  console.log(
    `已匯入：公司 ${data.companies.length}、非主管薪資 ${data.salaries.length - skippedSalaries}、職類薪資 ${data.wages.length}`,
  );
  if (skippedSalaries > 0) {
    console.warn(`略過 ${skippedSalaries} 筆找不到對應公司的非主管薪資`);
  }
});

import { seedRoles } from '../roles/seed-roles';
import { runCli } from './run';

runCli(async (db) => {
  const count = await db.transaction(seedRoles);
  console.log(`已寫入 ${count} 個職務`);
});

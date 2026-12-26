import { User } from '../users/user.entity';
import { runCli } from './run';

runCli(async (db) => {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email) throw new Error('用法：npm run user:promote -- <email>');
  const { affected } = await db
    .getRepository(User)
    .update({ email }, { role: 'MODERATOR' });
  if (!affected) throw new Error('找不到這個 Email 的帳號');
  console.log('已升級為審核員');
});

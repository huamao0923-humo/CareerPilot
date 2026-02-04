import { Client } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

async function clearCompanies() {
  console.log('🧹 開始清空公司資料表...');

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();

    // ⚠️ 注意：這會刪除所有公司資料！
    // 如果有 Post (貼文) 關聯到公司，可能會因為 Foreign Key 擋住。
    // 這裡我們嘗試先清空 Posts (如果這是測試環境的話)，或是使用 CASCADE
    // 但為了安全，我們先只刪除 companies，如果報錯代表有貼文綁定中
    
    // 選項 A: 溫和刪除 (如果有貼文會報錯，保護資料)
    // await client.query('DELETE FROM "companies"');

    // 選項 B: 強制重置 (連同 id 一起重算，最乾淨)
    // ⚠️ 警告：這會清空資料表內容
    await client.query('TRUNCATE TABLE "companies" RESTART IDENTITY CASCADE');

    console.log('✅ 公司資料表已清空！');

  } catch (err: any) {
    console.error('❌ 清空失敗:', err.message);
    console.log('💡 提示：如果出現 foreign key 錯誤，代表有「貼文」關聯到這些公司，你需要先刪除貼文。');
  } finally {
    await client.end();
  }
}

clearCompanies();
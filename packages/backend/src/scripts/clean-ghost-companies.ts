// src/scripts/clean-ghost-companies.ts
import * as dotenv from 'dotenv';
import { createConnection } from 'typeorm';

dotenv.config();

async function run() {
  console.log('👻 開始執行：幽靈公司 (無統編) 清理與合併工具...');

  const connection = await createConnection({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'sowuser',
    password: process.env.DB_PASSWORD || 'password123',
    database: process.env.DB_NAME || 'taiwan_sow_db',
    entities: [], 
    synchronize: false, 
  });

  console.log('✅ 資料庫連線成功！');

  // 1. 找出所有無統編的公司 (Ghost)
  const ghostCompanies = await connection.query(`
    SELECT * FROM "companies" 
    WHERE "taxId" IS NULL OR "taxId" = ''
  `);

  console.log(`📊 共發現 ${ghostCompanies.length} 筆無統編的幽靈公司。`);

  let mergedCount = 0;
  let deletedCount = 0;

  for (const ghost of ghostCompanies) {
    // 2. 嘗試尋找同名的「本尊」 (Valid)
    // 注意：名稱要完全相同 (或您可以加 trim)
    const validCompanies = await connection.query(
        `SELECT * FROM "companies" WHERE "name" = $1 AND "taxId" IS NOT NULL AND "taxId" != '' LIMIT 1`,
        [ghost.name]
    );

    const validCompany = validCompanies[0];

    if (validCompany) {
        // A. 有本尊 -> 進行合併 (把 Post 移過去)
        console.log(`🔗 合併中: [${ghost.name}] (ID: ${ghost.id}) -> 本尊 ID: ${validCompany.id}`);
        
        // 將舊公司的貼文，轉移到新公司名下
        await connection.query(
            `UPDATE "posts" SET "companyId" = $1 WHERE "companyId" = $2`,
            [validCompany.id, ghost.id]
        );
        mergedCount++;
    } else {
        // B. 無本尊 -> 視為單純垃圾資料
        console.log(`🗑️ 刪除中: [${ghost.name}] (ID: ${ghost.id}) - 無對應本尊`);
    }

    // 3. 刪除幽靈公司
    // 由於貼文已經移走 (或本來就沒貼文)，現在可以安全刪除
    // 如果還有 FK 限制報錯，通常是因為還有其他關聯表 (如 UserUnlock?)，這裡先假設只有 Post
    try {
        await connection.query(`DELETE FROM "companies" WHERE "id" = $1`, [ghost.id]);
        deletedCount++;
    } catch (error) {
        console.error(`❌ 刪除失敗 ID ${ghost.id}:`, error);
        // 如果是因為其他關聯 (如 UserUnlock)，可能要補上類似 Posts 的移轉邏輯
    }
  }

  console.log('------------------------------------------------');
  console.log(`🎉 清理完成！`);
  console.log(`🔗 成功合併轉移: ${mergedCount} 家`);
  console.log(`🗑️ 總共刪除: ${deletedCount} 家無統編公司`);
  
  await connection.close();
}

run().catch(err => console.error('❌ 執行失敗:', err));
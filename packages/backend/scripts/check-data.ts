import { Client } from 'pg';
import * as dotenv from 'dotenv';

// 載入環境變數
dotenv.config();

async function checkData() {
  console.log('🕵️‍♂️ 開始進行資料庫健康檢查...');

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();

    // 1. 檢查總筆數
    const countRes = await client.query('SELECT COUNT(*) FROM "companies"');
    const totalCount = countRes.rows[0].count;
    console.log(`\n📈 目前資料庫總公司數： ${totalCount} 筆`);
    console.log('------------------------------------------------');

    // 2. 檢查資本額前 10 大公司 (驗證資料準確度)
    console.log('🏆 台灣前 10 大資本額公司 (驗證排序與數值):');
    const topRes = await client.query(`
        SELECT name, industry, capital, address 
        FROM "companies" 
        ORDER BY capital DESC 
        LIMIT 10
    `);
    
    // 用表格顯示比較好看
    console.table(topRes.rows.map(row => ({
        公司名稱: row.name,
        產業分類: row.industry,
        '資本額(億)': (parseInt(row.capital) / 100000000).toFixed(2) + ' 億', // 換算成億比較好讀
        地址: row.address?.substring(0, 10) + '...' // 地址太長截斷
    })));

    console.log('------------------------------------------------');

    // 3. 檢查產業分類統計 (驗證分類邏輯是否正常)
    console.log('🏭 產業分類統計 (前 15 名):');
    const industryRes = await client.query(`
        SELECT industry, COUNT(*) as count 
        FROM "companies" 
        GROUP BY industry 
        ORDER BY count DESC
        LIMIT 15
    `);

    console.table(industryRes.rows.map(row => ({
        產業分類: row.industry || '⚠️ 未分類 (需注意)',
        數量: row.count
    })));

  } catch (err) {
    console.error('❌ 檢查失敗:', err);
  } finally {
    await client.end();
    console.log('\n👋 檢查結束');
  }
}

checkData();
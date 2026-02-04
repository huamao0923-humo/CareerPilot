// src/scripts/fix-sql-final.ts
import * as dotenv from 'dotenv';
import { createConnection } from 'typeorm';

dotenv.config();

// 🔍 完整擴充版的產業偵測邏輯
function detectIndustry(name: string): string {
  // 1. 半導體與電子業 (最優先)
  // 特別加入台積電、聯電等關鍵字
  if (name.includes('積體電路') || name.includes('半導體') || name.includes('晶圓') || name.includes('日月光') || name.includes('聯發科') || name.includes('台積電') || name.includes('聯電') || name.includes('世界先進')) 
    return '半導體業（含設計、代工、封測）';
  
  // 鴻海歸類於此 (電腦、電子產品及光學製品)
  if (name.includes('鴻海') || name.includes('電子') || name.includes('微電子') || name.includes('技嘉') || name.includes('華碩') || name.includes('廣達') || name.includes('緯創') || name.includes('仁寶') || name.includes('英業達') || name.includes('和碩') || name.includes('宏碁') || name.includes('微星') || name.includes('佳世達')) 
    return '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）';

  if (name.includes('光電') || name.includes('面板') || name.includes('友達') || name.includes('群創') || name.includes('太陽能') || name.includes('光學') || name.includes('大立光') || name.includes('玉晶光')) 
    return '光電業（面板、LED、太陽能）';

  if (name.includes('電路板') || name.includes('PCB') || name.includes('被動元件') || name.includes('國巨') || name.includes('台達電') || name.includes('華新科') || name.includes('欣興') || name.includes('南電')) 
    return '電子零組件製造業（含 PCB、被動元件等）';

  // 2. 金融保險
  if (name.includes('金控') || name.includes('銀行') || name.includes('人壽') || name.includes('保險') || name.includes('證券') || name.includes('投信') || name.includes('產物') || name.includes('富邦') || name.includes('國泰') || name.includes('中信') || name.includes('玉山') || name.includes('元大')) 
    return '金融業（含銀行、證券、保險）';

  // 3. 傳產與製造
  if (name.includes('塑膠') || name.includes('石化') || name.includes('化學') || name.includes('南亞') || name.includes('台塑') || name.includes('長春') || name.includes('台化')) 
    return '化學材料製造業（石化工業、塑膠原料）';

  if (name.includes('鋼鐵') || name.includes('金屬') || name.includes('中鋼') || name.includes('鋁業') || name.includes('東和鋼鐵') || name.includes('燁聯')) 
    return '基本金屬製造業（鋼鐵、鋁材）';

  if (name.includes('機械') || name.includes('電機') || name.includes('精機') || name.includes('上銀') || name.includes('亞德客')) 
    return '機械設備製造業（工具機、自動化設備）';

  if (name.includes('電力') || name.includes('重電') || name.includes('電線') || name.includes('電纜') || name.includes('士林電機') || name.includes('華城') || name.includes('中興電')) 
    return '電力設備製造業（重電、電線電纜）';

  // 4. 營建與運輸
  if (name.includes('營造') || name.includes('建設') || name.includes('工程') || name.includes('開發') || name.includes('水泥') || name.includes('台泥') || name.includes('亞泥') || name.includes('遠雄') || name.includes('興富發')) 
    return '營造工程業（含土木、建築與室內裝修）';

  if (name.includes('海運') || name.includes('航空') || name.includes('運輸') || name.includes('物流') || name.includes('長榮') || name.includes('陽明') || name.includes('華航') || name.includes('萬海') || name.includes('星宇') || name.includes('宅配通')) 
    return '運輸及倉儲業（含海運、航空、陸運物流）';

  // 5. 服務與零售
  if (name.includes('電信') || name.includes('台灣大') || name.includes('遠傳') || name.includes('中華電')) 
    return '電信業（行動通訊、固網、數據服務）';

  if (name.includes('資訊') || name.includes('軟體') || name.includes('資安') || name.includes('系統') || name.includes('網路') || name.includes('精誠') || name.includes('零壹') || name.includes('敦陽')) 
    return '資訊服務業（軟體開發、系統整合、資安）';

  if (name.includes('百貨') || name.includes('超商') || name.includes('全聯') || name.includes('統一超') || name.includes('全家') || name.includes('零售') || name.includes('貿易') || name.includes('商場') || name.includes('新光三越') || name.includes('SOGO') || name.includes('momo')) 
    return '批發及零售業（含量販、超商、百貨）';

  if (name.includes('餐飲') || name.includes('飯店') || name.includes('酒店') || name.includes('王品') || name.includes('麥當勞') || name.includes('瓦城') || name.includes('晶華') || name.includes('國賓')) 
    return '餐飲業（連鎖餐飲、飯店餐飲）';

  if (name.includes('食品') || name.includes('飲料') || name.includes('統一') || name.includes('大成') || name.includes('卜蜂') || name.includes('佳格')) 
    return '食品製造業（加工食品、飲料、飼料）';

  // 6. 生技醫療
  if (name.includes('醫院') || name.includes('診所') || name.includes('長庚') || name.includes('馬偕')) 
    return '醫療保健服務業（醫院、診所、醫檢）';

  if (name.includes('生技') || name.includes('製藥') || name.includes('藥品') || name.includes('醫藥') || name.includes('藥業') || name.includes('中化') || name.includes('永信') || name.includes('藥華藥')) 
    return '生技醫藥業（製藥、醫療器材、新藥研發）';

  return '未分類'; // 如果都沒對中
}

async function run() {
  console.log('🚀 開始執行：[SQL 終極暴力版] 產業分類修復...');

  const connection = await createConnection({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'sowuser',
    password: process.env.DB_PASSWORD || 'password123',
    database: process.env.DB_NAME || 'taiwan_sow_db',
    entities: [], // 🔥 故意留空，完全不載入實體，避免 Property not found 錯誤
    synchronize: false, 
  });

  console.log('✅ 資料庫連線成功！');

  // 1. 強制檢查並建立欄位 (如果不存在)
  console.log('🔧 檢查資料庫 Schema...');
  await connection.query(`
    ALTER TABLE "companies" 
    ADD COLUMN IF NOT EXISTS "industry" VARCHAR(255);
  `);
  console.log('✅ 確保 "industry" 欄位已存在。');

  // 2. 診斷：看看鴻海目前的狀態 (驗證用)
  console.log('------------------------------------------------');
  const checkList = ['鴻海', '台灣積體電路'];
  for (const keyword of checkList) {
      const before = await connection.query(`SELECT id, name, industry FROM "companies" WHERE name LIKE '%${keyword}%' LIMIT 1`);
      console.log(`👀 更新前 [${keyword}] 的資料:`, before[0] || '無資料');
  }
  console.log('------------------------------------------------');

  // 3. 使用 SQL 撈出所有公司 (只取 id, name, industry)
  const companies = await connection.query(`
    SELECT id, name, industry FROM "companies"
  `);
  
  console.log(`📊 共掃描到 ${companies.length} 家公司，開始全面分析...`);

  let updatedCount = 0;

  for (const company of companies) {
    const detectedIndustry = detectIndustry(company.name);

    if (detectedIndustry !== '未分類') {
        const currentIndustry = company.industry;

        // 如果目前是空的，或是跟偵測結果不一樣，就更新
        if (!currentIndustry || currentIndustry === '未分類' || currentIndustry !== detectedIndustry) {
            
            // 🔥 使用純 SQL 更新，繞過 TypeORM 實體檢查
            await connection.query(
                `UPDATE "companies" SET "industry" = $1 WHERE "id" = $2`,
                [detectedIndustry, company.id]
            );
            
            // 只印出前 5 筆和包含關鍵字的更新，避免洗版
            if (updatedCount < 5 || company.name.includes('鴻海') || company.name.includes('積體電路')) {
                console.log(`🔄 更新: [${company.name}] -> ${detectedIndustry}`);
            }
            updatedCount++;
        }
    }
  }

  console.log('------------------------------------------------');
  console.log(`🎉 修復完成！總共更新了 ${updatedCount} 筆公司資料。`);

  // 4. 驗收
  console.log('------------------------------------------------');
  console.log('✨ 驗收更新結果：');
  for (const keyword of checkList) {
      const after = await connection.query(`SELECT id, name, industry FROM "companies" WHERE name LIKE '%${keyword}%' LIMIT 1`);
      console.log(`✅ 更新後 [${keyword}] 的資料:`, after[0]);
  }
  
  await connection.close();
}

run().catch(err => console.error('❌ 執行失敗:', err));
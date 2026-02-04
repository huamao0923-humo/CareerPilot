import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';
const iconv = require('iconv-lite');
import { Client } from 'pg';
import * as dotenv from 'dotenv';

// 載入環境變數
dotenv.config();

// 🎯 設定目標：上市+上櫃加起來大約 1800 家，全收！
const TOP_N_LIMIT = 20000;

/**
 * 📂 欲掃描的檔案列表
 * 腳本會自動檢查這些檔案是否存在，存在的就會讀取並合併
 */
const FILES_TO_SCAN = [
    't187ap03_L.csv', // 上市公司
    't187ap03_O.csv', // 上櫃公司
    'companies.csv'   // 備用檔名
];

/**
 * 🏭 官方產業代碼對照表
 * 整合上市與上櫃 (OTC) 的分類標準
 */
const CODE_TO_INDUSTRY: Record<string, string> = {
    '1': '傳統產業（水泥、塑膠、紡織、鋼鐵）',
    '2': '食品製造業（加工食品、飲料、飼料）',
    '3': '化學材料製造業（石化工業、塑膠原料）',
    '4': '傳統產業（水泥、塑膠、紡織、鋼鐵）',
    '5': '機械設備製造業（工具機、自動化設備）',
    '6': '電力設備製造業（重電、電線電纜）',
    '8': '傳統產業（水泥、塑膠、紡織、鋼鐵）',
    '9': '傳統產業（水泥、塑膠、紡織、鋼鐵）',
    '10': '基本金屬製造業（鋼鐵、鋁材）',
    '11': '化學材料製造業（石化工業、塑膠原料）',
    '12': '機械設備製造業（工具機、自動化設備）',
    '14': '營造工程業（含土木、建築與室內裝修）',
    '15': '運輸及倉儲業（含海運、航空、陸運物流）',
    '16': '觀光餐旅（連鎖餐飲、飯店餐飲）',
    '17': '金融業（含銀行、證券、保險）',
    '18': '批發及零售業（含量販、超商、百貨）',
    '21': '化學材料製造業（石化工業、塑膠原料）',
    '22': '生技醫藥業（製藥、醫療器材、新藥研發）',
    '23': '化學材料製造業（石化工業、塑膠原料）',
    '24': '半導體業（含設計、代工、封測）',
    '25': '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）',
    '26': '光電業（面板、LED、太陽能）',
    '27': '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）', // 通信網路
    '28': '電子零組件製造業（含 PCB、被動元件等）',
    '29': '批發及零售業（含量販、超商、百貨）', // 電子通路
    '30': '資訊服務業（軟體開發、系統整合、資安）',
    '31': '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）', // 其他電子
    '32': '文化創意業（文創、遊戲、展演）', // ✨ 上櫃新增
    '33': '農業科技業（農藥、肥料、育種）', // ✨ 上櫃新增
    '35': '電力設備製造業（重電、電線電纜）', // 綠能環保
    '36': '資訊服務業（軟體開發、系統整合、資安）', // 數位雲端
    '37': '傳統產業（水泥、塑膠、紡織、鋼鐵）', // 運動休閒
    '38': '其他產業（非營利組織、教育機構、複合式產業）', // 居家生活
};

/**
 * 🔍 關鍵字產業偵測 (Fallback)
 */
function determineIndustryByKeyword(name: string): string {
    if (!name) return '未分類';
    if (name.includes('積體電路') || name.includes('半導體') || name.includes('晶圓') || name.includes('日月光') || name.includes('聯發科') || name.includes('台積電')) return '半導體業（含設計、代工、封測）';
    if (name.includes('電子') || name.includes('微電子') || name.includes('技嘉') || name.includes('華碩') || name.includes('廣達') || name.includes('緯創') || name.includes('仁寶') || name.includes('鴻海')) return '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）';
    if (name.includes('光電') || name.includes('面板') || name.includes('友達') || name.includes('群創') || name.includes('太陽能') || name.includes('光學') || name.includes('大立光')) return '光電業（面板、LED、太陽能）';
    if (name.includes('電路板') || name.includes('PCB') || name.includes('被動元件') || name.includes('國巨') || name.includes('台達電') || name.includes('華新科')) return '電子零組件製造業（含 PCB、被動元件等）';
    if (name.includes('金控') || name.includes('銀行') || name.includes('人壽') || name.includes('保險') || name.includes('證券') || name.includes('投信') || name.includes('富邦') || name.includes('國泰')) return '金融業（含銀行、證券、保險）';
    if (name.includes('塑膠') || name.includes('石化') || name.includes('化學') || name.includes('南亞') || name.includes('台塑')) return '化學材料製造業（石化工業、塑膠原料）';
    if (name.includes('鋼鐵') || name.includes('金屬') || name.includes('中鋼') || name.includes('鋁業')) return '基本金屬製造業（鋼鐵、鋁材）';
    if (name.includes('機械') || name.includes('電機') || name.includes('精機') || name.includes('上銀')) return '機械設備製造業（工具機、自動化設備）';
    if (name.includes('電力') || name.includes('重電') || name.includes('電線') || name.includes('電纜') || name.includes('士林電機') || name.includes('華城')) return '電力設備製造業（重電、電線電纜）';
    if (name.includes('營造') || name.includes('建設') || name.includes('工程') || name.includes('開發') || name.includes('水泥') || name.includes('遠雄')) return '營造工程業（含土木、建築與室內裝修）';
    if (name.includes('海運') || name.includes('航空') || name.includes('運輸') || name.includes('物流') || name.includes('長榮') || name.includes('陽明') || name.includes('華航')) return '運輸及倉儲業（含海運、航空、陸運物流）';
    if (name.includes('電信') || name.includes('台灣大') || name.includes('遠傳') || name.includes('中華電')) return '電信業（行動通訊、固網、數據服務）';
    if (name.includes('資訊') || name.includes('軟體') || name.includes('資安') || name.includes('系統') || name.includes('精誠') || name.includes('遊戲')) return '資訊服務業（軟體開發、系統整合、資安）';
    if (name.includes('百貨') || name.includes('超商') || name.includes('全聯') || name.includes('統一超') || name.includes('全家') || name.includes('零售') || name.includes('貿易')) return '批發及零售業（含量販、超商、百貨）';
    if (name.includes('餐飲') || name.includes('飯店') || name.includes('酒店') || name.includes('王品') || name.includes('麥當勞')) return '餐飲業（連鎖餐飲、飯店餐飲）';
    if (name.includes('食品') || name.includes('飲料') || name.includes('統一') || name.includes('大成')) return '食品製造業（加工食品、飲料、飼料）';
    if (name.includes('醫院') || name.includes('診所') || name.includes('長庚')) return '醫療保健服務業（醫院、診所、醫檢）';
    if (name.includes('生技') || name.includes('製藥') || name.includes('藥品') || name.includes('醫藥')) return '生技醫藥業（製藥、醫療器材、新藥研發）';
    
    return '未分類';
}

/**
 * 讀取單一 CSV 檔案並回傳公司資料陣列
 */
function readCsvFile(filePath: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
        const results: any[] = [];
        console.log(`📂 讀取檔案: ${filePath}`);

        fs.createReadStream(filePath)
            // .pipe(iconv.decodeStream('big5')) // 若中文亂碼請取消此行註解
            .pipe(csv())
            .on('data', (row: any) => {
                const name = row['公司名稱'];
                const taxId = row['營利事業統一編號'];
                let capitalStr = row['實收資本額'] || '0';
                const address = row['住址'] || '';
                const industryCode = row['產業別'];

                // 轉數字
                const capital = parseInt(capitalStr.toString().replace(/,/g, ''), 10);

                if (taxId && name && capital > 0) {
                    // 1. 先查表
                    let industry = CODE_TO_INDUSTRY[industryCode];
                    
                    // 2. 查不到則用關鍵字
                    if (!industry || industry === '未分類') {
                        industry = determineIndustryByKeyword(name);
                    }

                    results.push({
                        taxId: taxId.trim(),
                        name: name.trim(),
                        capital: capital,
                        address: address,
                        industry: industry
                    });
                }
            })
            .on('end', () => {
                console.log(`   └─ 成功讀取 ${results.length} 筆資料`);
                resolve(results);
            })
            .on('error', (err) => reject(err));
    });
}

/**
 * 主程式
 */
async function importCompanies() {
  console.log('🚀 開始執行：[多檔合併模式] 匯入上市/上櫃公司資料...');
  
  // 1. 檢查並蒐集檔案
  const targetFiles: string[] = [];
  for (const file of FILES_TO_SCAN) {
      const fullPath = path.join(process.cwd(), file);
      if (fs.existsSync(fullPath)) {
          targetFiles.push(fullPath);
      }
  }

  if (targetFiles.length === 0) {
      console.error(`❌ 找不到任何目標檔案 (例如 t187ap03_L.csv 或 t187ap03_O.csv)`);
      console.error('請將下載的檔案放入專案根目錄！');
      return;
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log('✅ 資料庫連線成功');

    // 2. 讀取所有檔案並合併
    let allCompanies: any[] = [];
    for (const filePath of targetFiles) {
        const companiesFromFile = await readCsvFile(filePath);
        allCompanies = allCompanies.concat(companiesFromFile);
    }

    console.log(`📊 檔案讀取結束！總共蒐集到 ${allCompanies.length} 筆公司資料`);
    console.log('🔢 正在依資本額排序...');

    // 依資本額排序（大 -> 小）
    allCompanies.sort((a, b) => b.capital - a.capital);
    
    // 取前 N 名 (基本上就是全收了)
    const topCompanies = allCompanies.slice(0, TOP_N_LIMIT);

    console.log(`🏆 準備匯入 ${topCompanies.length} 筆資料...`);

    let successCount = 0;
    
    // 3. 批次寫入
    for (const company of topCompanies) {
        const query = `
            INSERT INTO "companies" ("taxId", "name", "capital", "address", "industry", "createdAt", "updatedAt")
            VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
            ON CONFLICT ("taxId") 
            DO UPDATE SET 
                "capital" = EXCLUDED."capital",
                "industry" = EXCLUDED."industry", 
                "address" = EXCLUDED."address",
                "updatedAt" = NOW();
        `;
        
        const values = [
            company.taxId,
            company.name,
            company.capital,
            company.address,
            company.industry
        ];

        try {
            await client.query(query, values);
            successCount++;
            if (successCount % 100 === 0) {
                process.stdout.write('.');
            }
        } catch (err) {
             // 忽略錯誤
        }
    }

    console.log(`\n🎉 匯入完成！成功匯入/更新 ${successCount} 筆公司資料。`);

  } catch (err) {
    console.error('💥 發生錯誤:', err);
  } finally {
    await client.end();
    console.log('👋 程式結束');
  }
}

importCompanies();
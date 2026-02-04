import axios from 'axios';
import { Client } from 'pg';
import * as dotenv from 'dotenv';

// 載入環境變數
dotenv.config();

/**
 * 🎯 設定目標：只收錄資本額前 N 名的公司
 */
const TOP_N_LIMIT = 20000;

/**
 * 💰 資本額門檻 (記憶體優化)
 * 為了避免記憶體爆掉，我們只保留資本額大於此數字的公司。
 * 根據經驗，台灣前 2 萬大公司的資本額通常都在 3000 萬 ~ 5000 萬以上。
 * 這裡設定 3000 萬 (30,000,000) 作為安全過濾線。
 */
const CAPITAL_THRESHOLD = 30000000;

/**
 * 🔗 政府 API 設定
 * OID: 199E9553-A774-42B2-93E1-300D41E7A8A3 (公司登記基本資料-應用一)
 */
const API_BASE_URL = 'https://data.gcis.nat.gov.tw/od/data/api/199E9553-A774-42B2-93E1-300D41E7A8A3';

/**
 * 🏭 官方產業代碼對照表 (混合策略 Part 1)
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
    '16': '餐飲業（連鎖餐飲、飯店餐飲）',
    '17': '金融業（含銀行、證券、保險）',
    '18': '批發及零售業（含量販、超商、百貨）',
    '21': '化學材料製造業（石化工業、塑膠原料）',
    '22': '生技醫藥業（製藥、醫療器材、新藥研發）',
    '23': '化學材料製造業（石化工業、塑膠原料）',
    '24': '半導體業（含設計、代工、封測）',
    '25': '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）',
    '26': '光電業（面板、LED、太陽能）',
    '27': '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）',
    '28': '電子零組件製造業（含 PCB、被動元件等）',
    '29': '批發及零售業（含量販、超商、百貨）',
    '30': '資訊服務業（軟體開發、系統整合、資安）',
    '31': '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）',
    '35': '電力設備製造業（重電、電線電纜）',
    '36': '資訊服務業（軟體開發、系統整合、資安）',
    '37': '傳統產業（水泥、塑膠、紡織、鋼鐵）',
    '38': '其他產業（非營利組織、教育機構、複合式產業）',
};

/**
 * 🔍 關鍵字產業偵測 (混合策略 Part 2 - Fallback)
 */
function determineIndustryByKeyword(name: string): string {
    if (!name) return '未分類';
    if (name.includes('積體電路') || name.includes('半導體') || name.includes('晶圓') || name.includes('日月光') || name.includes('聯發科') || name.includes('台積電')) return '半導體業（含設計、代工、封測）';
    if (name.includes('電子') || name.includes('微電子') || name.includes('技嘉') || name.includes('華碩') || name.includes('廣達') || name.includes('緯創') || name.includes('仁寶') || name.includes('鴻海') || name.includes('英業達') || name.includes('和碩') || name.includes('宏碁') || name.includes('微星') || name.includes('佳世達')) return '電腦、電子產品及光學製品業（含伺服器、筆電、相機鏡頭）';
    if (name.includes('光電') || name.includes('面板') || name.includes('友達') || name.includes('群創') || name.includes('太陽能') || name.includes('光學') || name.includes('大立光') || name.includes('玉晶光') || name.includes('背光')) return '光電業（面板、LED、太陽能）';
    if (name.includes('電路板') || name.includes('PCB') || name.includes('被動元件') || name.includes('國巨') || name.includes('台達電') || name.includes('華新科') || name.includes('欣興') || name.includes('健鼎')) return '電子零組件製造業（含 PCB、被動元件等）';
    if (name.includes('金控') || name.includes('銀行') || name.includes('人壽') || name.includes('保險') || name.includes('證券') || name.includes('投信') || name.includes('產物') || name.includes('富邦') || name.includes('國泰') || name.includes('中信') || name.includes('玉山') || name.includes('元大')) return '金融業（含銀行、證券、保險）';
    if (name.includes('塑膠') || name.includes('石化') || name.includes('化學') || name.includes('南亞') || name.includes('台塑') || name.includes('長春') || name.includes('奇美實業') || name.includes('台泥') || name.includes('亞泥')) return '傳統產業（水泥、塑膠、紡織、鋼鐵）';
    if (name.includes('鋼鐵') || name.includes('金屬') || name.includes('中鋼') || name.includes('鋁業') || name.includes('東和') || name.includes('燁聯')) return '基本金屬製造業（鋼鐵、鋁材）';
    if (name.includes('機械') || name.includes('電機') || name.includes('精機') || name.includes('上銀') || name.includes('亞德客') || name.includes('東台')) return '機械設備製造業（工具機、自動化設備）';
    if (name.includes('電力') || name.includes('重電') || name.includes('電線') || name.includes('電纜') || name.includes('士林電機') || name.includes('華城') || name.includes('中興電')) return '電力設備製造業（重電、電線電纜）';
    if (name.includes('營造') || name.includes('建設') || name.includes('工程') || name.includes('開發') || name.includes('水泥') || name.includes('遠雄') || name.includes('興富發')) return '營造工程業（含土木、建築與室內裝修）';
    if (name.includes('海運') || name.includes('航空') || name.includes('運輸') || name.includes('物流') || name.includes('長榮') || name.includes('陽明') || name.includes('華航') || name.includes('萬海') || name.includes('星宇') || name.includes('宅配通') || name.includes('客運')) return '運輸及倉儲業（含海運、航空、陸運物流）';
    if (name.includes('電信') || name.includes('台灣大') || name.includes('遠傳') || name.includes('中華電')) return '電信業（行動通訊、固網、數據服務）';
    if (name.includes('資訊') || name.includes('軟體') || name.includes('資安') || name.includes('系統') || name.includes('網路') || name.includes('精誠') || name.includes('零壹') || name.includes('敦陽') || name.includes('遊戲')) return '資訊服務業（軟體開發、系統整合、資安）';
    if (name.includes('百貨') || name.includes('超商') || name.includes('全聯') || name.includes('統一超') || name.includes('全家') || name.includes('零售') || name.includes('貿易') || name.includes('商場') || name.includes('新光三越') || name.includes('SOGO') || name.includes('好市多')) return '批發及零售業（含量販、超商、百貨）';
    if (name.includes('餐飲') || name.includes('飯店') || name.includes('酒店') || name.includes('王品') || name.includes('麥當勞') || name.includes('瓦城') || name.includes('晶華') || name.includes('國賓') || name.includes('美食')) return '餐飲業（連鎖餐飲、飯店餐飲）';
    if (name.includes('食品') || name.includes('飲料') || name.includes('統一') || name.includes('大成') || name.includes('卜蜂') || name.includes('佳格')) return '食品製造業（加工食品、飲料、飼料）';
    if (name.includes('醫院') || name.includes('診所') || name.includes('長庚') || name.includes('馬偕') || name.includes('慈濟') || name.includes('醫療')) return '醫療保健服務業（醫院、診所、醫檢）';
    if (name.includes('生技') || name.includes('製藥') || name.includes('藥品') || name.includes('醫藥') || name.includes('藥業') || name.includes('中化') || name.includes('永信')) return '生技醫藥業（製藥、醫療器材、新藥研發）';
    return '未分類';
}

/**
 * 延遲函式 (避免打 API 太快被鎖 IP)
 */
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 主程式
 */
async function importCompaniesViaAPI() {
  console.log('🚀 開始執行：API 串接匯入腳本 (分頁爬取模式)');
  console.log('💡 策略：混合使用 [官方代碼] 與 [關鍵字偵測]');
  
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log('✅ 資料庫連線成功');

    const companies: any[] = [];
    let skip = 0;
    const limit = 2000; // API 單次最大筆數
    let hasMore = true;
    let totalFetched = 0;
    let isFirstBatch = true;

    console.log(`📡 開始連線至政府 API...`);
    console.log(`⚖️  過濾條件：只保留資本額 >= ${CAPITAL_THRESHOLD} 元的公司`);

    while (hasMore) {
        // 1. 組裝 API URL
        const url = `${API_BASE_URL}?$format=json&$top=${limit}&$skip=${skip}`;
        
        try {
            const response = await axios.get(url, { 
                timeout: 30000, // 30秒 timeout
                headers: { 'User-Agent': 'Mozilla/5.0' } // 偽裝成瀏覽器
            }); 
            
            const data = response.data;

            if (!Array.isArray(data) || data.length === 0) {
                console.log('🏁 API 回傳空陣列，資料抓取完畢。');
                hasMore = false;
                break;
            }

            // 除錯：印出第一筆資料的欄位名稱 (只印一次)
            if (isFirstBatch && data.length > 0) {
                console.log('📋 API 回傳欄位範例:', Object.keys(data[0]));
                isFirstBatch = false;
            }

            // 2. 處理這一批資料
            let batchKeepCount = 0;
            for (const row of data) {
                // 政府 API 欄位名稱相容處理
                const name = row['公司名稱'] || row['Company_Name'];
                const taxId = row['統一編號'] || row['Business_Accounting_NO'];
                const address = row['公司所在地'] || row['Company_Location'];
                
                // 嘗試取得官方產業代碼 (如果有)
                const industryCode = row['產業別'] || row['Industry_Class'];

                let capitalRaw = row['實收資本額(元)'] || row['Capital_Stock_Amount'] || '0';
                const capital = parseInt(capitalRaw.toString().replace(/,/g, ''), 10);

                // 3. 過濾：只保留大公司
                if (capital >= CAPITAL_THRESHOLD) {
                    
                    // 4. 產業判斷：混合策略
                    let industry = CODE_TO_INDUSTRY[industryCode];
                    if (!industry || industry === '未分類') {
                        industry = determineIndustryByKeyword(name);
                    }

                    companies.push({
                        taxId,
                        name,
                        capital,
                        address,
                        industry
                    });
                    batchKeepCount++;
                }
            }

            totalFetched += data.length;
            console.log(`⬇️ 已掃描 ${totalFetched} 筆，本批保留 ${batchKeepCount} 筆 (總保留: ${companies.length}) - Offset: ${skip}`);

            // 準備下一頁
            skip += limit;

            // 5. 休息一下
            await delay(500); 

        } catch (error: any) {
            console.error(`❌ API 請求失敗 (Skip: ${skip}):`, error.message);
            console.log('🔄 嘗試重試...');
            await delay(3000); 
            // 如果連續失敗建議手動終止，或加上重試上限
        }
    }

    console.log(`📊 掃描結束！符合資格的公司共 ${companies.length} 筆。`);
    console.log('🔢 正在依資本額排序...');

    // 依資本額排序（大 -> 小）
    companies.sort((a, b) => b.capital - a.capital);
    
    // 取前 N 名
    const topCompanies = companies.slice(0, TOP_N_LIMIT);

    console.log(`🏆 已篩選出前 ${topCompanies.length} 大公司，準備寫入資料庫...`);

    let successCount = 0;
    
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
                 // 進度顯示
            }
        } catch (err) {
             // 忽略錯誤
        }
    }

    console.log(`\n🎉 匯入完成！成功匯入/更新 ${successCount} 筆公司資料。`);

  } catch (err) {
    console.error('💥 發生嚴重錯誤:', err);
  } finally {
    await client.end();
    console.log('👋 程式結束');
  }
}

// 執行
importCompaniesViaAPI();
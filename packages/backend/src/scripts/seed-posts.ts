// Path: src/scripts/seed-posts.ts
import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import 'dotenv/config';

import { User } from '../users/entities/user.entity';
import { Company } from '../companies/entities/company.entity';
import { Post } from '../posts/entities/post.entity';
import { UserUnlock } from '../user-unlock/entities/user-unlock.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, Company, Post, UserUnlock],
  ssl: true, 
  extra: { ssl: { rejectUnauthorized: false } },
});

// 💰 計算年薪的小幫手
function calculateAnnual(salary: number, bonus: number, yearEnd: number, config: any) {
    let total = salary * 12; // 基本 12 個月

    // 計算獎金
    if (config?.bonusType === 'FIXED_AMOUNT') {
        total += bonus;
    } else {
        // 預設為 MONTH_COUNT (月數)
        total += salary * bonus;
    }

    // 計算年終
    if (config?.yearEndType === 'FIXED_AMOUNT') {
        total += yearEnd;
    } else {
        // 預設為 MONTH_COUNT (月數)
        total += salary * yearEnd;
    }

    return Math.round(total);
}

async function seed() {
  console.log('🌱 正在連線資料庫並啟動【安全且高品質】播種程序...');
  
  try {
    await AppDataSource.initialize();
    const companyRepo = AppDataSource.getRepository(Company);
    const postRepo = AppDataSource.getRepository(Post);

    const jsonPath = path.resolve(__dirname, '../../seeds/data/posts.json');
    if (!fs.existsSync(jsonPath)) {
        console.error(`❌ 找不到 JSON 檔案: ${jsonPath}`);
        return;
    }

    const rawData = fs.readFileSync(jsonPath, 'utf-8');
    const postsData = JSON.parse(rawData);

    for (const postData of postsData) {
        // 1. 查找或建立公司資料
        let company = await companyRepo.findOne({ where: { taxId: postData.taxId } });

        if (!company) {
            console.log(`   🏭 建立新公司資料: ${postData.companyName}`);
            company = companyRepo.create({
                name: postData.companyName,
                taxId: postData.taxId,
                industry: postData.industry,
                address: postData.city
            });
            await companyRepo.save(company);
        }

        // 2. 數值安全轉換函式
        const n = (val: any) => (val === undefined || val === null) ? 0 : Number(val);

        // 3. 🔥 關鍵：計算年薪 (Calculated Annual Salary)
        const baseSalary = n(postData.salary);
        const bonusVal = n(postData.bonusAmount);
        const yearEndVal = n(postData.yearEndBonusAmount);
        
        // 自動幫您算出年薪！
        const annualSalary = calculateAnnual(baseSalary, bonusVal, yearEndVal, postData.salaryConfig);

        // 4. 準備貼文資料 (安全過濾版)
        // 🔥 關鍵修正：這裡把 moodRating 解構出來並且不使用，避免資料庫報錯
        const { 
            companyName, 
            taxId, 
            industry, 
            salaryConfig, 
            moodRating, // 👈 取出但不使用
            ...safePostData 
        } = postData;

        // 使用 safePostData 建立物件
        const newPost = postRepo.create({
            ...safePostData,
            company: company,
            userId: postData.userId,
            // 寫入完整薪資數據
            salary: baseSalary,
            bonusAmount: bonusVal,
            yearEndBonusAmount: yearEndVal,
            calculatedAnnualSalary: annualSalary, // ✅ 寫入計算好的年薪
            calculatedAverageMonthlySalary: Math.round(annualSalary / 12),
            
            // 確保評分欄位皆為數字
            environmentRating: n(postData.environmentRating),
            hrRating: n(postData.hrRating),
            interviewContentRating: n(postData.interviewContentRating),
            replyEfficiencyRating: n(postData.replyEfficiencyRating),
            futureDevelopmentRating: n(postData.futureDevelopmentRating),
            workloadRating: n(postData.workloadRating),
            overtimeRating: n(postData.overtimeRating),
            teamAtmosphereRating: n(postData.teamAtmosphereRating),
            managerStyleRating: n(postData.managerStyleRating),
            // 存儲薪資結構 JSON
            salaryStructure: salaryConfig
        });

        // 🔥 雙重保險：強制刪除實例上的 moodRating 屬性
        if ('moodRating' in newPost) {
            delete (newPost as any).moodRating;
        }

        // 執行寫入
        await postRepo.save(newPost);
        
        // 顯示日誌 (顯示年薪以確認計算成功)
        const displayTitle = postData.jobTitle || postData.currentJobTitle || '未知職稱';
        console.log(`   ✅ 匯入成功: [${company.name}] ${displayTitle} (年薪: ${Math.round(annualSalary/1000)}k)`);
    }

    console.log('\n🚀 【任務完成】資料已全數播種成功！(已自動略過 moodRating 欄位)');

  } catch (error: any) {
    console.error('❌ 匯入過程發生嚴重錯誤:');
    console.error('   錯誤訊息:', error.message);
  } finally {
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
  }
}

seed();
// Path: src/database/seeds/seed-cold-start-v10.ts
import { DataSource } from 'typeorm';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { Company } from '../../companies/entities/company.entity';
import { User } from '../../users/entities/user.entity';
import { Interview, InterviewStatus } from '../../interviews/entities/interview.entity';
import { WorkShare } from '../../work-shares/entities/work-share.entity';
import { SalaryUnit } from '../../posts/salary.enum';
import * as bcrypt from 'bcrypt';

// ==========================================
// 1. 文字生成庫 (Text Pools) - 分流版
// ==========================================

// --- 面試專用文字 ---
const INTERVIEW_EXPERIENCES = [
  "面試過程大約兩小時。第一關是人資核對資料，詢問離職原因與期望薪資。第二關是部門主管，問了很多關於過去專案的細節，包含遭遇的困難以及如何解決。有進行白板題測試，考了 LeetCode Medium 難度的演算法與資料結構。整體氣氛算輕鬆，但問題都很犀利，建議對自己的履歷要非常熟悉。",
  "採取視訊面試，總共有三關。第一關是技術測驗，考了 System Design 和 SQL 優化。第二關是主管面試，主要聊人格特質與團隊合作經驗。第三關是 CTO，問了對公司產品的看法以及未來的職涯規劃。面試官都很專業，也會詳細介紹部門風氣。",
  "面試流程蠻快的，投遞履歷後三天收到通知。面試當天先做了一份邏輯測驗，接著直接跟主管面談。主管很重視『解決問題的能力』，問了很多情境題，例如：『如果專案延遲該怎麼處理？』。最後有讓我提問，我問了關於部門技術疊代的問題，主管回答得很詳細。",
  "整體感覺是一間很重視基本功的公司。技術面試沒有考太偏門的題目，主要聚焦在語言特性 (Java/Spring Boot) 以及資料庫 transaction isolation level 等觀念。面試官人很好，卡住的時候會給提示。不過薪資部分壓得有點低，可能要有點談判技巧。"
];

const INTERVIEW_ADVICES = [
  "強烈建議刷題，特別是 Array 和 String 相關的題目。另外，對於 Java 多執行緒的概念要很清楚。",
  "面試前一定要做功課，去了解他們的產品在做什麼，如果能提出一些產品改進的見解，會非常加分。",
  "英文自我介紹要準備，雖然工作上不常用到，但面試流程中有一段是全英文對話。",
  "薪資部分這間公司比較死板，建議在第一關 HR 面試時就先把底線踩死，避免浪費彼此時間。"
];

// --- 職場專用文字 ---
const WORK_CONTENTS = [
  "工作氣氛良好，同事之間很願意互相幫忙。每天早上有站立會議 (Daily Stand-up)，進度追蹤得很緊，但不會讓人感到不舒服。公司採用 Scrum 開發模式，兩週一個 Sprint。程式碼審查 (Code Review) 很嚴格，這對於提升技術能力很有幫助。",
  "典型的責任制，加班狀況視專案而定。忙季的時候 (例如雙 11 前夕) 可能會到晚上九點十點，但淡季通常都能準時下班。公司福利不錯，有免費零食跟定期聚餐，每季還有部門旅遊補助。",
  "部門風氣比較傳統，流程稍微繁瑣一點。要做一個功能需要經過層層簽核，有時候會覺得效率不高。不過優點是工作非常穩定，極少裁員，適合追求安穩生活的人。年終獎金通常有 2-3 個月，算是業界平均水準。",
  "這裡的步調非常快，新技術導入得很積極。如果你喜歡挑戰新事物，這裡絕對是天堂。但相對的，你需要有很強的自學能力，因為沒有人有時間手把手教你。抗壓性要強，因為需求變更還蠻頻繁的。"
];

const WORK_ADVICES = [
  "跨部門溝通在這邊非常重要，因為我們常常需要跟 PM 和 UI/UX 設計師協作。如果太過本位主義會很難生存。",
  "剛進來的前三個月是關鍵期，建議多發問、多做筆記。這裡的前輩雖然忙，但只要你態度好，通常都願意教。",
  "學會『向上管理』很重要，定時回報進度，不要讓主管覺得你失聯。另外，每週的週報要好好寫，那是考核的重要依據。",
  "這是一間很看重『績效』的公司，每年兩次的 Performance Review 很硬。建議平常就要收集好自己的貢獻數據，談薪水才有底氣。"
];

const USER_NICKNAMES = [
  "竹科工程師", "南港PM", "金融小資族", "外商業務", "全端開發者", 
  "行銷企劃", "資深獵頭", "新鮮人小明", "爆肝設計師", "資料科學家",
  "神秘客", "職場觀察家", "自由工作者", "科技新貴", "傳產老鳥"
];

// ==========================================
// 2. 輔助函式
// ==========================================
function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ==========================================
// 3. 主執行程式 (v10.0 - 強制修復版)
// ==========================================
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const queryRunner = dataSource.createQueryRunner();

  await queryRunner.connect();
  console.log('🚀 開始執行 v10.0 冷啟動 (測試模式：各 4 筆)...');

  // A. 清空舊資料 (使用 TRUNCATE 加速)
  console.log('🗑️  正在清空資料表 (Interviews, WorkShares, Posts)...');
  try {
    // 為了避免外鍵約束錯誤，這裡加上 CASCADE
    await queryRunner.query(`TRUNCATE TABLE "interviews" CASCADE`);
    await queryRunner.query(`TRUNCATE TABLE "work_shares" CASCADE`);
    await queryRunner.query(`TRUNCATE TABLE "posts" CASCADE`); // 清除舊表資料
  } catch (e) {
    console.log('⚠️  清空資料表時遇到輕微警告 (可忽略):', e.message);
  }

  // B. 準備使用者池
  const userRepo = dataSource.getRepository(User);
  const users: User[] = [];

  console.log('👥 準備虛擬使用者...');
  for (let i = 0; i < USER_NICKNAMES.length; i++) {
    const email = `user${i + 1}@fake.com`;
    let user = await userRepo.findOne({ where: { email } });

    if (!user) {
      user = new User();
      user.email = email;
      user.nickname = USER_NICKNAMES[i];
      user.password = await bcrypt.hash('123456', 10);
      user.t_coins = randomInt(50, 500);
      user = await userRepo.save(user);
    }
    users.push(user);
  }

  // C. 準備公司資料
  const companyRepo = dataSource.getRepository(Company);
  const companies = await companyRepo.find();

  if (companies.length === 0) {
    console.error('❌ 錯誤：資料庫中沒有公司！請先匯入公司資料 (v1 或 v2 腳本)。');
    await app.close();
    return;
  }

  // D. 生成資料
  await queryRunner.startTransaction();

  try {
    // 🔥 測試模式：各 4 筆
    const INTERVIEW_COUNT = 4;
    const WORK_SHARE_COUNT = 4;
    const BATCH_SIZE = 10; 

    // --- 1. 生成面試心得 (Interviews) ---
    console.log(`🎤 生成 ${INTERVIEW_COUNT} 筆面試心得...`);
    let interviewBatch: Interview[] = [];
    
    for (let i = 0; i < INTERVIEW_COUNT; i++) {
      const targetCompany = randomItem(companies);
      const targetUser = randomItem(users);

      const interview = new Interview();
      interview.company = targetCompany;
      interview.user = targetUser;
      interview.jobTitle = randomItem(['軟體工程師', '產品經理', '數位行銷', '業務專員', '數據分析師']);
      interview.city = randomItem(['台北市', '新北市', '新竹市', '台中市', '高雄市']);
      interview.interviewDate = '2025-' + String(randomInt(1, 12)).padStart(2, '0');
      
      // 面試專屬欄位
      interview.interviewStatus = randomItem([InterviewStatus.PASS, InterviewStatus.FAIL, InterviewStatus.PENDING]);
      interview.interviewExperience = randomItem(INTERVIEW_EXPERIENCES);
      interview.advice = randomItem(INTERVIEW_ADVICES);

      // 薪資
      interview.salary = randomInt(40000, 150000);
      interview.salaryUnit = SalaryUnit.MONTHLY;
      interview.salaryStructure = { annualIncludesAll: false, bonusType: 'MONTH_COUNT' };

      // 評分
      interview.environmentRating = randomInt(3, 5);
      interview.hrRating = randomInt(2, 5);
      interview.interviewContentRating = randomInt(3, 5);
      interview.replyEfficiencyRating = randomInt(3, 5);
      interview.futureDevelopmentRating = randomInt(3, 5);

      interviewBatch.push(interview);

      if (interviewBatch.length >= BATCH_SIZE) {
        await queryRunner.manager.save(Interview, interviewBatch);
        interviewBatch = [];
      }
    }
    if (interviewBatch.length > 0) await queryRunner.manager.save(Interview, interviewBatch);
    console.log('\n✅ 面試心得生成完畢！');

    // --- 2. 生成職場現況 (WorkShares) ---
    console.log(`💼 生成 ${WORK_SHARE_COUNT} 筆職場現況...`);
    let workShareBatch: WorkShare[] = [];

    for (let i = 0; i < WORK_SHARE_COUNT; i++) {
      const targetCompany = randomItem(companies);
      const targetUser = randomItem(users);

      const workShare = new WorkShare();
      workShare.company = targetCompany;
      workShare.user = targetUser;
      workShare.jobTitle = randomItem(['後端工程師', '前端工程師', 'PM', '業務經理', '行政專員']);
      workShare.department = randomItem(['研發部', '行銷部', '業務部', '管理處']);
      workShare.departmentSize = randomItem(['1-10人', '11-30人', '31-100人']);
      workShare.city = randomItem(['台北市', '新北市', '新竹市', '台中市', '台南市']);
      workShare.startDate = '2023-' + String(randomInt(1, 12)).padStart(2, '0');
      workShare.workYearsAtCompany = randomInt(1, 5);
      workShare.totalWorkYears = randomInt(1, 10);

      // 職場專屬欄位
      workShare.workContent = randomItem(WORK_CONTENTS);
      workShare.advice = randomItem(WORK_ADVICES);

      // 薪資
      workShare.salary = randomInt(38000, 120000);
      workShare.salaryUnit = SalaryUnit.MONTHLY;
      workShare.bonusAmount = randomInt(1, 4);

      // 評分
      workShare.environmentRating = randomInt(3, 5);
      workShare.workloadRating = randomInt(2, 5);
      workShare.overtimeRating = randomInt(2, 5);
      workShare.teamAtmosphereRating = randomInt(3, 5);
      workShare.managerStyleRating = randomInt(3, 5);
      workShare.futureDevelopmentRating = randomInt(3, 5);

      workShareBatch.push(workShare);

      if (workShareBatch.length >= BATCH_SIZE) {
        await queryRunner.manager.save(WorkShare, workShareBatch);
        workShareBatch = [];
      }
    }
    if (workShareBatch.length > 0) await queryRunner.manager.save(WorkShare, workShareBatch);
    console.log('\n✅ 職場現況生成完畢！');


    await queryRunner.commitTransaction();
    console.log('✨ 資料寫入完成！');

    // E. 最終統計校正
    console.log('🔄 更新公司評論總數 (Interviews + WorkShares)...');

    // 🔥【強制修復】手動新增欄位，避免 Entity 同步失敗
    console.log('🛠️  (Hotfix) 檢查並強制建立 reviewCount 欄位...');
    await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "reviewCount" integer DEFAULT 0`);

    await queryRunner.query(`
        UPDATE companies c
        SET "reviewCount" = (
            (SELECT COUNT(*) FROM interviews i WHERE i."companyId" = c.id) +
            (SELECT COUNT(*) FROM work_shares w WHERE w."companyId" = c.id)
        )
    `);

    console.log('🎉 v10.0 測試版完成！資料庫現在有各 4 筆最新資料。');

  } catch (err) {
    console.error('❌ 發生錯誤，回滾中...', err);
    if (queryRunner.isTransactionActive) {
      await queryRunner.rollbackTransaction();
    }
  } finally {
    await queryRunner.release();
    await app.close();
  }
}

bootstrap();
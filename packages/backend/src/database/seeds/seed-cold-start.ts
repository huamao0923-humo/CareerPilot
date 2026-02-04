// Path: src/database/seeds/seed-cold-start.ts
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
// 1. 文字生成庫
// ==========================================
const ADVICE_OPENINGS = [
  "對於想要進入這間公司的朋友，我強烈建議你要先調整好心態。",
  "這份工作雖然看起來光鮮亮麗，但實際上有許多不為人知的辛苦。",
  "如果你是剛畢業的新鮮人，這間公司絕對是你練功的好地方。",
  "誠心建議，面試前一定要熟讀公司的財報與近期新聞。",
  "想給未來的同事一些過來人的建議，希望能幫助你們少走冤枉路。"
];

const ADVICE_BODIES = [
  "首先，專業能力絕對是基礎，工具的使用要熟練。其次，跨部門溝通非常重要，如果太過本位主義會很難生存。再來，要學會向上管理，適時回報進度。",
  "這裡的步調非常快，每天都有開不完的會跟解不完的 Bug。建議你要培養強大的抗壓性。另外，英文能力在這裡是必備的。",
  "面試表現熱忱很重要，但更重要的是展現解決問題的邏輯。進來之後，前三個月是關鍵期，要盡快熟悉系統架構與業務流程。"
];

const ADVICE_CLOSINGS = [
  "總之，這是一次難得的挑戰，準備好了就勇敢投遞履歷吧！",
  "希望這些分享對你有幫助，祝大家求職順利。",
  "職場這條路很長，選對環境比選對薪水更重要，加油！"
];

const USER_NICKNAMES = ["竹科工程師", "南港PM", "金融小資族", "外商業務", "全端開發者", "行銷企劃", "資深獵頭", "新鮮人小明", "爆肝設計師"];

// ==========================================
// 2. 輔助函式
// ==========================================
function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateAdvice(): string {
  return `${randomItem(ADVICE_OPENINGS)}\n\n${randomItem(ADVICE_BODIES)}\n\n${randomItem(ADVICE_CLOSINGS)}`;
}

// ==========================================
// 3. 主執行程式
// ==========================================
async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const queryRunner = dataSource.createQueryRunner();

  await queryRunner.connect();
  console.log('🚀 開始執行冷啟動貼文寫入 (修正 Not Null 欄位版)...');

  try {
    // A. 準備虛擬使用者
    const userRepo = dataSource.getRepository(User);
    const users: User[] = [];

    for (const nickname of USER_NICKNAMES) {
      const email = `${nickname}@example.com`;
      let user = await userRepo.findOne({ where: { email } });

      if (!user) {
        user = new User();
        user.email = email;
        user.nickname = nickname;
        user.password = await bcrypt.hash('123456', 10);
        user = await userRepo.save(user);
      }
      users.push(user);
    }

    // B. 獲取公司池
    const companyRepo = dataSource.getRepository(Company);
    const companies = await companyRepo.find();
    if (companies.length === 0) {
      console.error('❌ 錯誤：資料庫中沒有公司！請先匯入 1887 筆資料。');
      return;
    }

    // C. 生成貼文
    const TOTAL_DATA = 1000;
    const BATCH_SIZE = 50;

    for (let i = 0; i < TOTAL_DATA; i += BATCH_SIZE) {
      await queryRunner.startTransaction();
      try {
        for (let j = 0; j < BATCH_SIZE; j++) {
          const company = randomItem(companies);
          const user = randomItem(users);
          const isInterview = Math.random() > 0.5;

          if (isInterview) {
            const interview = new Interview();
            interview.company = company;
            interview.user = user;
            interview.jobTitle = randomItem(['軟體工程師', 'PM', '業務專員', '行政助理', '製程工程師']);
            interview.city = randomItem(['台北市', '新竹市', '台中市', '高雄市']);
            interview.interviewDate = '2024-06';
            interview.interviewStatus = randomItem([InterviewStatus.PASS, InterviewStatus.PENDING]);
            
            interview.salary = randomInt(40000, 80000);
            interview.salaryUnit = SalaryUnit.MONTHLY;
            interview.interviewExperience = "面試氣分良好，主管會詢問過往專案經驗，也會有簡單的技術測驗。問題主要圍繞在解決困難的過程。";
            interview.advice = generateAdvice();
            
            interview.environmentRating = randomInt(3, 5);
            interview.hrRating = randomInt(3, 5);
            interview.interviewContentRating = randomInt(3, 5);
            interview.replyEfficiencyRating = randomInt(3, 5);
            interview.futureDevelopmentRating = randomInt(3, 5);
            interview.salaryStructure = { annualIncludesAll: false, bonusType: 'MONTH_COUNT', yearEndType: 'MONTH_COUNT' };
            
            await queryRunner.manager.save(interview);
          } else {
            const work = new WorkShare();
            work.company = company;
            work.user = user;
            work.jobTitle = randomItem(['資深工程師', '行銷主管', '營運助理', '專案經理', '設計師']);
            
            // ✨ 修正：補上 WorkShare 的必填 (Not Null) 欄位
            work.department = randomItem(['研發部', '行銷部', '業務部', 'IT部', '管理處']);
            work.departmentSize = randomItem(['10人以下', '11-30人', '31-100人', '100人以上']);
            work.startDate = '2022-01';
            work.workYearsAtCompany = randomInt(1, 5);
            work.totalWorkYears = randomInt(3, 10);
            
            work.city = randomItem(['台北市', '桃園市', '台中市', '新北市']);
            work.salary = randomInt(50000, 120000);
            work.salaryUnit = SalaryUnit.MONTHLY;
            work.workContent = "工作內容紮實，同事間相處和睦，溝通透明。公司制度健全，有明確的升遷管道與考核標準。";
            work.advice = generateAdvice();
            
            // 評分欄位
            work.environmentRating = randomInt(3, 5);
            work.workloadRating = randomInt(2, 5);
            work.overtimeRating = randomInt(1, 5);
            work.teamAtmosphereRating = randomInt(3, 5);
            work.managerStyleRating = randomInt(3, 5);
            work.futureDevelopmentRating = randomInt(3, 5);
            
            await queryRunner.manager.save(work);
          }
        }
        await queryRunner.commitTransaction();
        process.stdout.write('█');
      } catch (err) {
        await queryRunner.rollbackTransaction();
        console.error('\n❌ 批次寫入失敗:', err.message);
      }
    }

    console.log('\n✨ 貼文填充完成！正在更新評論數...');

    // D. 校正 Review Count (使用正確的表格名稱 "work_shares")
    await queryRunner.query(`
      UPDATE companies c
      SET "reviewCount" = (
        (SELECT COUNT(*) FROM interviews i WHERE i."companyId" = c.id) +
        (SELECT COUNT(*) FROM work_shares w WHERE w."companyId" = c.id)
      )
    `);

    console.log('🎉 冷啟動任務完成！');
  } catch (err) {
    console.error('❌ 發生錯誤:', err.message);
  } finally {
    await queryRunner.release();
    await app.close();
  }
}

bootstrap();
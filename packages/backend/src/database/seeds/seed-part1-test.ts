// Path: src/database/seeds/seed-part1-test.ts
import { DataSource } from 'typeorm';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { Company } from '../../companies/entities/company.entity';
import { User } from '../../users/entities/user.entity';
import { Interview, InterviewStatus } from '../../interviews/entities/interview.entity';
import { SalaryUnit } from '../../posts/salary.enum';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const queryRunner = dataSource.createQueryRunner();

  await queryRunner.connect();
  console.log('🚀 開始執行 Part 1 測試匯入 (半導體業)...');

  try {
    // 🔥 Step 0: 自動修復資料庫欄位 (別的方法)
    // 直接由程式碼確認欄位是否存在，不存在就補上，不用手動去 SQL Editor
    console.log('🔧 正在檢查並自動修復資料庫結構...');
    await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "reviewCount" integer DEFAULT 0`);
    console.log('✅ 資料庫結構確認完畢 (reviewCount 欄位已就緒)');

    // 1. 讀取 JSON 檔案
    const dataPath = path.join(process.cwd(), 'src/database/seeds/data/interviews-part1.json');
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const interviewDataList = JSON.parse(rawData);
    console.log(`📂 讀取到 ${interviewDataList.length} 筆資料`);

    // 2. 準備使用者
    const user = await dataSource.getRepository(User).findOne({ where: {} });
    if (!user) {
      throw new Error('❌ 資料庫中沒有任何使用者，無法建立關聯！請先執行使用者建立腳本。');
    }
    console.log(`👤 將使用用戶 ID: ${user.id} (${user.nickname}) 進行發文`);

    await queryRunner.startTransaction();

    // 先清除可能存在的舊測試資料，避免重複堆積
    console.log('🧹 清除舊的測試資料...');
    await queryRunner.query(`
        DELETE FROM interviews 
        WHERE "companyId" IN (
            SELECT id FROM companies WHERE "taxId" IN ('22099131', '59084313')
        )
    `);

    for (const data of interviewDataList) {
      // 3. 處理公司 (Find or Create)
      let company = await queryRunner.manager.findOne(Company, { 
        where: { taxId: data.taxId } 
      });

      if (!company) {
        console.log(`🏢 建立新公司: ${data.companyName}`);
        company = new Company();
        company.name = data.companyName;
        company.taxId = data.taxId;
        company.industry = data.industry;
        company.capital = 0; 
        company = await queryRunner.manager.save(Company, company);
      } else {
        // console.log(`🏢 使用現有公司: ${company.name}`);
      }

      // 4. 建立面試心得
      const interview = new Interview();
      interview.company = company;
      interview.user = user;
      
      interview.jobTitle = data.jobTitle;
      interview.city = data.city;
      interview.interviewDate = data.interviewDate;
      interview.interviewStatus = data.interviewStatus as InterviewStatus;
      
      interview.salary = data.salary;
      interview.salaryUnit = data.salaryUnit as SalaryUnit;
      interview.bonusAmount = data.bonusAmount || 0;
      interview.yearEndBonusAmount = data.yearEndBonusAmount || 0;
      interview.salaryStructure = { annualIncludesAll: false, bonusType: 'MONTH_COUNT', yearEndType: 'MONTH_COUNT' };

      interview.interviewExperience = data.interviewExperience;
      interview.advice = data.advice;

      interview.environmentRating = data.environmentRating;
      interview.hrRating = data.hrRating;
      interview.interviewContentRating = data.interviewContentRating;
      interview.replyEfficiencyRating = data.replyEfficiencyRating;
      interview.futureDevelopmentRating = data.futureDevelopmentRating;

      await queryRunner.manager.save(Interview, interview);
    }

    await queryRunner.commitTransaction();
    console.log('✅ 資料寫入成功！');

    // 5. 更新公司評論數 (使用 TypeORM 方式更新，比較安全)
    console.log('🔄 更新公司統計數據...');
    
    // 針對這兩家公司重新計算並更新
    const targetTaxIds = ['22099131', '59084313'];
    for (const taxId of targetTaxIds) {
        const comp = await dataSource.getRepository(Company).findOne({ where: { taxId } });
        if (comp) {
            // 算出數量
            const iCount = await dataSource.getRepository(Interview).count({ where: { companyId: comp.id } });
            // 如果還沒建立 WorkShare Entity 或 table，這裡先當作 0，避免報錯
            let wCount = 0;
            try {
                 // 嘗試查詢，如果失敗就當作 0
                 // wCount = await dataSource.getRepository(WorkShare).count({ where: { companyId: comp.id } });
            } catch (e) {}

            comp.reviewCount = iCount + wCount;
            await dataSource.getRepository(Company).save(comp);
            console.log(`   -> ${comp.name}: ${comp.reviewCount} 篇`);
        }
    }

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
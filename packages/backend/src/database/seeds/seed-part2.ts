// Path: src/database/seeds/seed-part2.ts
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
  console.log('🚀 開始執行 Part 2 量產匯入 (金融/軟體/餐飲)...');

  // 本次新增的 6 間公司統編
  const targetTaxIds = [
    '07300329', // 國泰金
    '86517616', // 玉山銀
    '53754668', // Gogolook
    '24953364', // KKCompany
    '84630426', // 王品
    '23533866'  // 鼎泰豐
  ];

  try {
    // 1. 讀取 JSON 檔案 (Part 2)
    const dataPath = path.join(process.cwd(), 'src/database/seeds/data', 'interviews-part2.json');
    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const interviewDataList = JSON.parse(rawData);
    console.log(`📂 讀取到 ${interviewDataList.length} 筆資料`);

    // 2. 準備使用者
    const user = await dataSource.getRepository(User).findOne({ where: {} });
    if (!user) throw new Error('❌ 資料庫中沒有任何使用者，請先註冊一個帳號或執行基礎 Seed');
    console.log(`👤 使用發文者: ${user.nickname}`);

    await queryRunner.startTransaction();

    // 3. 清除舊資料 (只針對這 6 間公司)
    console.log('🧹 清除本次目標公司的舊測試資料...');
    if (targetTaxIds.length > 0) {
        const taxIdString = targetTaxIds.map(id => `'${id}'`).join(',');
        await queryRunner.query(`
            DELETE FROM interviews 
            WHERE "companyId" IN (
                SELECT id FROM companies WHERE "taxId" IN (${taxIdString})
            )
        `);
    }

    // 4. 開始匯入
    for (const data of interviewDataList) {
      // 先嘗試用 taxId 找 (因為剛剛已經匯入 1887 筆，現在一定找得到)
      let company = await queryRunner.manager.findOne(Company, { 
        where: { taxId: data.taxId } 
      });

      // 如果找不到，嘗試用名稱找
      if (!company) {
          company = await queryRunner.manager.findOne(Company, { 
            where: { name: data.companyName } 
          });
      }

      // 如果真的還是找不到 (例如不在上市櫃清單中)，則建立簡易版
      if (!company) {
        console.warn(`⚠️ 找不到公司 ${data.companyName}，建立簡易版...`);
        company = new Company();
        company.name = data.companyName;
        company.taxId = data.taxId;
        company.industry = data.industry;
        company.capital = 0; 
        // 🔥 這裡已徹底移除 stockCode 賦值邏輯
        company = await queryRunner.manager.save(Company, company);
      }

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
    console.log('✅ 心得資料寫入成功！');

    // 5. 更新這些公司的評論數
    console.log('🔄 更新公司統計數據...');
    for (const taxId of targetTaxIds) {
        const comp = await dataSource.getRepository(Company).findOne({ where: { taxId } });
        if (comp) {
            const iCount = await dataSource.getRepository(Interview).count({ where: { companyId: comp.id } });
            comp.reviewCount = iCount; 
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
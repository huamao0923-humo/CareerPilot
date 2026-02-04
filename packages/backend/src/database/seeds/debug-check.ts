// Path: src/database/seeds/debug-check.ts
import { DataSource } from 'typeorm';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { Company } from '../../companies/entities/company.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const companyRepo = dataSource.getRepository(Company);

  console.log('♂️ [診斷模式] 開始檢查資料庫內容...');

  try {
    const [companies, count] = await companyRepo.findAndCount({
      take: 10,
      order: { id: 'ASC' }
    });

    console.log(`📊 目前資料庫共有 ${count} 間公司`);
    console.log('------------------------------------------------');

    companies.forEach(c => {
      console.log(`✅ 找到: [${c.name}]`);
      console.log(`   - ID: ${c.id}`);
      console.log(`   - 統編 (TaxId): "${c.taxId}" (長度: ${c.taxId?.length || 0})`);
      // ❌ 已移除 stockCode 診斷輸出
      console.log('---');
    });

    if (count > 0) {
        console.log('✨ 診斷完成：資料庫看起來已經有資料了！');
    } else {
        console.log('⚠️ 警告：資料庫目前是空的。');
    }

  } catch (err) {
    console.error('❌ 診斷過程發生錯誤:', err.message);
  } finally {
    await app.close();
  }
}

bootstrap();
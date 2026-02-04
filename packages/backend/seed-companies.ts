// seed-companies.ts

// 🚨 1. 必須在最第一行引入
import 'reflect-metadata'; 

import { DataSource } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';
import * as dotenv from 'dotenv'; 

dotenv.config();

// 2. 引入 Entity
import { Company } from './src/companies/entities/company.entity';
import { Post } from './src/posts/entities/post.entity';
import { User } from './src/users/entities/user.entity';

// 設定 DataSource
const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'sowuser',
    password: process.env.DB_PASSWORD || 'sowpassword',
    database: process.env.DB_NAME || 'taiwan_sow_db',
    entities: [Company, Post, User], 
    synchronize: false, 
});

const CSV_FILE_PATH = path.join(__dirname, '全國前500大公司資料集.csv');
const BATCH_SIZE = 500;

async function runSeeding() {
    try {
        console.log('Connecting to database...');
        await dataSource.initialize();
        console.log('✅ Database connected!');

        const companyRepository = dataSource.getRepository(Company);
        let records: Company[] = [];
        let processedCount = 0;
        let isFirstRow = true;

        // 清空舊資料
        const existingCount = await companyRepository.count();
        if (existingCount > 0) {
             console.log(`⚠️ Database contains ${existingCount} records. Clearing...`);
             await dataSource.query('TRUNCATE TABLE "companies" CASCADE');
             console.log('✅ Cleared table "companies" and related data.');
        }

        console.log(`Reading CSV from: ${CSV_FILE_PATH}`);
        
        const stream = fs.createReadStream(CSV_FILE_PATH, { encoding: 'utf8' }).pipe(csv());

        for await (const row of stream) {
            // 取得這一行的所有欄位名稱 (例如 ['﻿"統一編號"', '公司名稱'])
            const keys = Object.keys(row);

            // 🚨 關鍵修正：模糊比對找到正確的 Key
            // 只要欄位名稱「包含」統一編號，就當作是它 (忽略 BOM 和 引號)
            const taxIdKey = keys.find(k => k.includes('統一編號'));
            const nameKey = keys.find(k => k.includes('公司名稱'));

            // 除錯標題 (只印一次)
            if (isFirstRow) {
                console.log('🔍 Headers mapping:', { 
                    originalKeys: keys,
                    foundTaxIdKey: taxIdKey, 
                    foundNameKey: nameKey 
                });
                isFirstRow = false;
            }

            // 取得原始值
            let rawTaxId = taxIdKey ? row[taxIdKey] : null;
            let rawName = nameKey ? row[nameKey] : null;

            // 🧹 清理數值：移除可能殘留的引號、空白
            const taxId = rawTaxId ? String(rawTaxId).replace(/['"]/g, '').trim() : null;
            const companyName = rawName ? String(rawName).replace(/['"]/g, '').trim() : null;
            
            if (!taxId || !companyName) {
                continue;
            }

            const company = companyRepository.create({
                name: companyName,
                taxId: taxId,
            });

            records.push(company);
            processedCount++;

            if (records.length >= BATCH_SIZE) {
                await companyRepository.save(records, { chunk: 100 });
                console.log(`Imported ${processedCount} records...`);
                records = [];
            }
        }

        if (records.length > 0) {
            await companyRepository.save(records, { chunk: 100 });
        }
        
        console.log(`✅ Seeding complete! Total: ${processedCount}`);
        
    } catch (error) {
        console.error('❌ Seeding failed:', error);
    } finally {
        if (dataSource.isInitialized) {
            await dataSource.destroy();
        }
    }
}

runSeeding();
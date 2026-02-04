// Path: src/data-source.ts

import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 載入 .env 變數
dotenv.config();

// 🚨 關鍵修正：明確匯入所有實體，確保 TypeORM 能正確解析所有欄位（包括 industry）
import { User } from './users/entities/user.entity';
import { Post } from './posts/entities/post.entity';
import { Company } from './companies/entities/company.entity';
import { Interview } from './interviews/entities/interview.entity';
import { WorkShare } from './work-shares/entities/work-share.entity';
import { UserUnlock } from './user-unlock/entities/user-unlock.entity'; 

export const AppDataSource = new DataSource({
    type: 'postgres',
    
    // 優先使用 Render/Cloud 提供的 DATABASE_URL
    url: process.env.DATABASE_URL,
    
    // 如果沒有 URL 則使用個別參數（相容本地開發）
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'taiwan_sow_db', 

    /**
     * 🔥 核心修正：同步控制
     * 1. 雲端 Render 環境變數 TYPEORM_SYNC 設為 false
     * 2. 本地執行 schema:sync 指令時，此處會根據環境變數決定是否同步
     */
    synchronize: process.env.TYPEORM_SYNC === 'true', 
    
    logging: process.env.NODE_ENV === 'development',
    
    // 🚨 關鍵修正：明確列出所有實體，避免萬用字元 (*) 在 NestJS 編譯後路徑失效
    entities: [
        User,
        Post,
        Company,
        Interview,
        WorkShare,
        UserUnlock, 
    ],
    
    // 使用 path.join 確保跨平台兼容性
    migrations: [path.join(__dirname, 'migrations/*{.ts,.js}')], 
    
    subscribers: [],
    
    // 對於 Neon/Render 等雲端 DB，通常需要 SSL
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
});
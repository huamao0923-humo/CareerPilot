// Path: src/database/data-source.ts
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import * as path from 'path';

// 載入環境變數
dotenv.config();

// 這裡不要用 export const，直接定義
const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  
  ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,

  // 修正路徑以匹配專案結構
  entities: [path.join(__dirname, '/../**/*.entity{.ts,.js}')],
  migrations: [path.join(__dirname, '/migrations/*{.ts,.js}')],
  
  synchronize: false,
  logging: true,
});

// ✨ 這是唯一的導出 (CLI 要求的標準格式)
export default AppDataSource;
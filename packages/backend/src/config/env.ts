import { config } from 'dotenv';
import { resolve } from 'path';

// 載入本模組即讀取環境檔。先載入者優先，且不覆寫既有環境變數：真實環境變數 > .env.local > .env
const packageRoot = resolve(__dirname, '../..');
config({
  path: [resolve(packageRoot, '.env.local'), resolve(packageRoot, '.env')],
  quiet: true,
});

export type EnvSource = Record<string, string | undefined>;

export interface AppEnv {
  isProduction: boolean;
  port: number;
  jwtSecret: string;
  webUrl: string;
  corsOrigins: string[];
  /** 未設定時不採信任何 x-client-ip */
  internalApiKey: string | null;
}

export function readAppEnv(source: EnvSource = process.env): AppEnv {
  const isProduction = source.NODE_ENV === 'production';
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  if (isProduction) required.push('INTERNAL_API_KEY', 'WEB_URL');

  const missing = required.filter((name) => !source[name]?.trim());
  if (missing.length > 0) {
    throw new Error(`缺少必要的環境變數：${missing.join('、')}`);
  }

  if (isProduction && source.JWT_SECRET!.length < 32) {
    throw new Error('正式環境的 JWT_SECRET 至少要 32 個字元');
  }

  const webUrl = (source.WEB_URL?.trim() || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  );
  const corsOrigins = (source.CORS_ORIGINS || webUrl)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    isProduction,
    port: Number(source.PORT) || 3001,
    jwtSecret: source.JWT_SECRET!,
    webUrl,
    corsOrigins,
    internalApiKey: source.INTERNAL_API_KEY || null,
  };
}

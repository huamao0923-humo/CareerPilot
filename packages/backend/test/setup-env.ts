// 在載入任何應用程式碼之前執行；真實環境變數優先於 .env.local，所以不會碰到開發資料庫
Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL:
    process.env.TEST_DATABASE_URL ??
    'postgres://careerpilot:careerpilot_local@127.0.0.1:5440/careerpilot_test',
  JWT_SECRET: 'test-only-jwt-secret',
  INTERNAL_API_KEY: 'test-only-internal-key',
  WEB_URL: 'http://localhost:3000',
  CORS_ORIGINS: 'http://localhost:3000',
  RESEND_API_KEY: '',
  OPEN_ACCESS_UNTIL: '',
  QA_DAILY_QUESTIONS: '',
  GOOGLE_CLIENT_ID: '',
  GOOGLE_CLIENT_SECRET: '',
  LINE_CHANNEL_ID: '',
  LINE_CHANNEL_SECRET: '',
});

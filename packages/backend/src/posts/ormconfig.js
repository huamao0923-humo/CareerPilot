// ormconfig.js

// 如果你的 DB 參數在 .env 裡，需要這個
require('dotenv').config(); 

module.exports = {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: 5432,
    username: process.env.DB_USERNAME || 'sowuser', 
    password: process.env.DB_PASSWORD || 'sowpassword', 
    database: 'taiwan_sow_db',

    // 🚨 關鍵：指定你的 Entity 檔案路徑（假設你使用 dist/src 編譯模式）
    // 請根據你的實際路徑調整！
    entities: [
        'dist/src/companies/entities/*.entity.js', 
    ],
    // 注意：在 seeding 腳本裡不開啟同步，保證安全
    synchronize: false, 
};
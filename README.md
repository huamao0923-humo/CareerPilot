# CareerPilot 台灣職人攻略網

職涯數據平台 monorepo（NestJS 後端 + React/Vite 前端）。

## 架構總覽

```
┌────────────────────────┐        ┌──────────────────────────┐
│   Frontend (Vite)      │  HTTP  │   Backend (NestJS)       │
│   React 19 + TS        │ ─────► │   TypeScript + TypeORM   │
│   Tailwind, RHF, zod   │        │   JWT Auth, Resend Mail  │
│   Headless UI Modal    │        └────────────┬─────────────┘
└────────────────────────┘                     │
              ▲                                ▼
              │                    ┌──────────────────────────┐
              │                    │   PostgreSQL (Neon)      │
              │                    │   users, posts, companies│
              │                    └──────────────────────────┘
              │
       Vercel SPA hosting           Railway (Dockerfile)
```

## 技術堆疊

| 層級 | 技術 |
|---|---|
| 前端 | React 19、Vite 7、TypeScript 5.9、Tailwind 3、React Router 7、Headless UI、react-hook-form、zod、Recharts |
| 後端 | NestJS 11、TypeORM 0.3、PostgreSQL、JWT + Passport、bcrypt、Resend |
| 部署 | 後端 Railway（Docker），前端 Vercel（SPA），DB Neon |
| CI | GitHub Actions（lint、build、test） |

## 環境變數

啟動前先複製 `.env.example` 為 `.env`：

```bash
cp packages/backend/.env.example packages/backend/.env
cp packages/frontend/.env.example packages/frontend/.env
```

### 必填（後端）
- `JWT_SECRET` — JWT 簽章金鑰（32+ 字元隨機字串），缺少會 fail-fast
- `DATABASE_URL` — Neon/Render 連線字串（雲端優先，本地可改用 `DB_HOST` 等個別變數）
- `CORS_ORIGINS` — 允許的前端網址，多個用逗號分隔

### 選填（後端）
- `PORT`（預設 3000）
- `RESEND_API_KEY` / `MAIL_FROM` — 寄信功能
- `RESET_PASSWORD_URL` — 忘記密碼信件中的連結基底

### 必填（前端）
- `VITE_API_URL` — 後端 API 位址（例：`http://localhost:3001`）

## 快速開始

```bash
# 1. 安裝依賴
npm install --legacy-peer-deps

# 2. 設定環境變數（見上方）

# 3. 開發模式
npm run backend:dev      # 後端：http://localhost:3001
npm run frontend:dev     # 前端：http://localhost:5173
```

## 建置 / 部署

```bash
npm run build                  # 兩個 workspace 一起 build
npm run backend:build
npm run frontend:build
```

後端部署：`railway up`（讀取根目錄 `railway.toml` + `packages/backend/Dockerfile`）。
前端部署：推到 main 由 Vercel 自動建置（`packages/frontend/vercel.json` 已含 SPA rewrite）。

## 專案結構

```
packages/
├── backend/
│   ├── src/
│   │   ├── auth/         # JWT 策略、登入註冊、忘記密碼、DTO
│   │   ├── users/        # 個資、密碼 hash（bcrypt rounds=12）
│   │   ├── posts/        # 文章基底
│   │   ├── interviews/   # 面試心得
│   │   ├── work-shares/  # 職場現況
│   │   ├── companies/    # 公司資料、排行 API
│   │   ├── stats/        # 數據透視
│   │   ├── mail/         # Resend 寄信
│   │   ├── seeding/      # 資料種子
│   │   └── main.ts       # 啟動入口（含 fail-fast）
│   ├── Dockerfile        # multi-stage Node 20 alpine
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ui/             # Modal、Toast（Headless UI）
    │   │   ├── CreatePost/     # CharCounter、zod schema
    │   │   ├── Navbar.tsx
    │   │   ├── MobileMenu.tsx  # 行動裝置漢堡選單
    │   │   └── RequireAuth.tsx # 路由保護
    │   ├── constants/
    │   │   ├── industries.ts   # 全站共用產業分類
    │   │   ├── cities.ts       # 城市清單
    │   │   └── strings.ts      # 中文文案集中地（為 i18n 預留）
    │   ├── context/AuthContext.tsx
    │   ├── lib/apiError.ts     # axios 錯誤訊息規範
    │   ├── pages/              # Home、Login、Register、CreatePost...
    │   └── api.ts              # axios 實體（自動帶 token、401 攔截）
    └── .env.example
```

## 安全規範（節錄自根 CLAUDE.md）

- 寫入操作必須驗證 session，無 session 回 401
- 多租戶查詢需加 tenantId 過濾
- 生產環境禁止 hardcoded secret fallback；本專案 `JWT_SECRET` 缺少會啟動失敗
- CORS 透過 `CORS_ORIGINS` 環境變數白名單控管

## 開發約定

- 所有 PR 須通過 GitHub Actions（lint + build）
- 後端 API 需有 DTO + class-validator 標註
- 前端 fetch error 統一用 `lib/apiError.ts`
- UI 組件優先使用 `components/ui/Modal` 與 `Toast`，不用原生 `alert`
- 中文文案集中於 `constants/strings.ts`

## 常見問題

**啟動後端時報 `JWT_SECRET environment variable is not set`？**
請依 `.env.example` 設定 `JWT_SECRET`。

**前端登入後 Token 過期或 401 怎麼處理？**
axios response interceptor 會自動清除 localStorage 並導向 `/login`，不需手動處理。

**新增產業分類？**
編輯 [packages/frontend/src/constants/industries.ts](packages/frontend/src/constants/industries.ts) 一處即可，CompanyListPage 與 CreatePostPage 同步生效。

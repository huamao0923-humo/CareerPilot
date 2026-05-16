# CareerPilot

職涯數據平台 monorepo（NestJS 後端 + Next.js 15 前端）。

## 架構總覽

```
┌────────────────────────┐        ┌──────────────────────────┐
│   Web (Next.js 15)     │  HTTP  │   Backend (NestJS)       │
│   React 19 + shadcn/ui │ ─────► │   TypeScript + TypeORM   │
│   Tailwind v4, RHF/zod │        │   JWT Auth, Resend Mail  │
│   Server Components    │        └────────────┬─────────────┘
└────────────────────────┘                     │
              ▲                                ▼
              │                    ┌──────────────────────────┐
              │                    │   PostgreSQL (Neon)      │
              │                    │   users, posts, companies│
              │                    └──────────────────────────┘
              │
   Railway (Dockerfile)            Railway (Dockerfile)
   同 project 第二個 service       同 project 第一個 service
```

## 技術堆疊

| 層級 | 技術 |
|---|---|
| 前端 | Next.js 15、React 19、TypeScript 5.9、Tailwind v4、shadcn/ui、react-hook-form、zod |
| 後端 | NestJS 11、TypeORM 0.3、PostgreSQL、JWT + Passport、bcrypt、Resend |
| 部署 | Railway（Docker）兩個 service、DB Neon |
| CI | GitHub Actions（lint、build、test） |

## 環境變數

啟動前先複製 `.env.example`：

```bash
cp packages/backend/.env.example packages/backend/.env
cp packages/web/.env.example packages/web/.env.local
```

### 必填（後端）
- `JWT_SECRET` — JWT 簽章金鑰（32+ 字元隨機字串），缺少會 fail-fast
- `DATABASE_URL` — Neon 連線字串（雲端優先，本地可改用 `DB_HOST` 等個別變數）
- `CORS_ORIGINS` — 允許的前端網址，多個用逗號分隔

### 選填（後端）
- `PORT`（預設 3000）
- `RESEND_API_KEY` / `MAIL_FROM` — 寄信功能
- `RESET_PASSWORD_URL` — 忘記密碼信件中的連結基底

### 必填（Web — Next.js）
- `BACKEND_INTERNAL_URL` — 後端 API 位址
  - 本地開發：`http://localhost:3001`
  - Railway 部署：`http://backend.railway.internal:8080`（同 project internal network）

## 快速開始

```bash
# 1. 安裝依賴
npm install --legacy-peer-deps

# 2. 設定環境變數
cp packages/backend/.env.example packages/backend/.env
cp packages/web/.env.example packages/web/.env.local

# 3. 開發模式（concurrently 同時跑 backend + web）
npm run dev
# 或單獨跑：
npm run backend:dev      # 後端：http://localhost:3001
npm run web:dev          # Next.js：http://localhost:3000
```

## 建置 / 部署

```bash
npm run backend:build
npm run web:build              # Next.js standalone (.next/standalone/)
```

### Railway 部署（生產環境）

兩個 service 都在同一個 Railway project，透過 internal network 通訊。

| Service | Dockerfile | railway.toml | 必填 env vars |
|---|---|---|---|
| `backend` | [packages/backend/Dockerfile](packages/backend/Dockerfile) | 根目錄 [railway.toml](railway.toml) | `JWT_SECRET`、`DATABASE_URL`、`CORS_ORIGINS`（含 web public URL） |
| `web` | [packages/web/Dockerfile](packages/web/Dockerfile) | [packages/web/railway.toml](packages/web/railway.toml) | `BACKEND_INTERNAL_URL=http://backend.railway.internal:8080` |

**初次設定 web service**：
1. Railway UI 在現有 project 新增 service，連到同個 GitHub repo
2. Settings → Source → Config-as-code Path 填 `packages/web/railway.toml`
3. Settings → Variables 設 `BACKEND_INTERNAL_URL=http://backend.railway.internal:8080`
4. Settings → Networking → Generate public domain（targetPort 對齊容器 PORT=8080）
5. 把 web 的 public URL 加進 backend 的 `CORS_ORIGINS`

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
├── web/
│   ├── app/              # Next.js App Router（(auth) / (protected) / companies / latest-news / salary-rank ...）
│   ├── components/       # shadcn/ui + 自定義元件
│   ├── lib/              # api-server.ts、auth、utils
│   ├── middleware.ts     # 路由保護
│   ├── Dockerfile        # Next.js standalone
│   ├── railway.toml
│   └── .env.example
└── shared/               # 跨 package 共用型別
```

## 安全規範

- 寫入操作必須驗證 session，無 session 回 401
- 多租戶查詢需加 tenantId 過濾
- 生產環境禁止 hardcoded secret fallback；本專案 `JWT_SECRET` 缺少會啟動失敗
- CORS 透過 `CORS_ORIGINS` 環境變數白名單控管

## 開發約定

- 所有 PR 須通過 GitHub Actions（lint + build）
- 後端 API 需有 DTO + class-validator 標註
- UI 組件優先使用 shadcn/ui，不用原生 `alert`

## 常見問題

**啟動後端時報 `JWT_SECRET environment variable is not set`？**
請依 `.env.example` 設定 `JWT_SECRET`。

**Web 連不到 backend？**
本地開發確認 `BACKEND_INTERNAL_URL=http://localhost:3001` 且 backend 已啟動；Railway 部署確認 internal hostname 用 `http://backend.railway.internal:8080`（不是 3000）。

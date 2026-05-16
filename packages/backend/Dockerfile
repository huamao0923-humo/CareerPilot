# ────────────────────────────────────────────────
# CareerPilot Backend - Multi-stage Dockerfile
# 從 monorepo 根目錄 build
# ────────────────────────────────────────────────

ARG NODE_VERSION=20-alpine

# ── Stage 1: 安裝依賴（含 dev）────
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/shared/package.json ./packages/shared/
COPY packages/web/package.json ./packages/web/

# 用 legacy-peer-deps 對齊 root package.json install:all 腳本
# workspaces 解析需要看到所有 packages/*/package.json，即使 build 階段只用 backend
RUN npm ci --legacy-peer-deps --workspaces --include-workspace-root

# ── Stage 2: 建置 ────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY packages/backend ./packages/backend

RUN npm run build -w packages/backend

# ── Stage 3: 生產執行（僅含 production 依賴）────
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY packages/backend/package.json ./packages/backend/

RUN npm ci --legacy-peer-deps --workspaces --include-workspace-root --omit=dev

COPY --from=builder /app/packages/backend/dist ./packages/backend/dist

# Railway / Render 會自動注入 PORT
EXPOSE 3000

# tsc 把 scripts/ 與 src/ 都搬進 dist/，所以 main.js 在 dist/src/ 下
CMD ["node", "packages/backend/dist/src/main.js"]

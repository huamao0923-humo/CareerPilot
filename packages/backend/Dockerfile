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
COPY packages/frontend/package.json ./packages/frontend/

# 用 legacy-peer-deps 對齊 root package.json install:all 腳本
RUN npm ci --legacy-peer-deps --workspaces --include-workspace-root

# ── Stage 2: 建置 ────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/packages/backend/node_modules ./packages/backend/node_modules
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

CMD ["node", "packages/backend/dist/main.js"]

# ────────────────────────────────────────────────
# CareerPilot Web (Next.js) - Multi-stage Dockerfile
# 從 monorepo 根目錄 build
# Next.js standalone output（outputFileTracingRoot 已設為 monorepo 根）
# ────────────────────────────────────────────────

ARG NODE_VERSION=20-alpine

# ── Stage 1: 安裝全 workspace 依賴 ────
FROM node:${NODE_VERSION} AS deps
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/frontend/package.json ./packages/frontend/
COPY packages/shared/package.json ./packages/shared/
COPY packages/web/package.json ./packages/web/

RUN npm ci --legacy-peer-deps --workspaces --include-workspace-root

# ── Stage 2: 建置 (next build → .next/standalone) ────
FROM node:${NODE_VERSION} AS builder
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json ./
COPY packages/shared ./packages/shared
COPY packages/web ./packages/web
# Tailwind v4 + 部分套件無法 hoist，npm 把 tailwindcss 等放在 packages/web/node_modules
# 沒這層 webpack 找不到 tailwindcss 的 CSS entry
COPY --from=deps /app/packages/web/node_modules ./packages/web/node_modules

RUN npm run build -w packages/web

# ── Stage 3: 生產執行（minimal standalone bundle）────
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# 非 root 使用者執行（安全強化）
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Standalone bundle（含必要 node_modules + server.js）
COPY --from=builder --chown=nextjs:nodejs /app/packages/web/.next/standalone ./
# Static assets（standalone 不會自動包）
COPY --from=builder --chown=nextjs:nodejs /app/packages/web/.next/static ./packages/web/.next/static
# Public 資料夾（taiwan-counties.json 等）
COPY --from=builder --chown=nextjs:nodejs /app/packages/web/public ./packages/web/public

USER nextjs

EXPOSE 3000

# Railway / Render 會注入 PORT，server.js 會讀取 PORT/HOSTNAME 環境變數
CMD ["node", "packages/web/server.js"]

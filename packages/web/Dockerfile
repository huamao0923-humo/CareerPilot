# 從 monorepo 根目錄建置：docker build -f packages/web/Dockerfile .

FROM node:24-alpine
WORKDIR /app
# npm ci 需要所有 workspace 的 package.json 才能對照 lockfile
COPY package.json package-lock.json ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/shared/package.json ./packages/shared/
COPY packages/web/package.json ./packages/web/
# 不可省略 devDependencies：next start 要用 typescript 讀 next.config.ts，缺少時會在啟動時現場下載
RUN npm ci --legacy-peer-deps -w packages/web -w packages/shared
COPY packages/shared ./packages/shared
COPY --chown=node:node packages/web ./packages/web
# 建置時就會寫入 canonical 與 sitemap，沒給就中止
ARG NEXT_PUBLIC_APP_URL
RUN test -n "$NEXT_PUBLIC_APP_URL" && npm run build -w packages/web && chown -R node:node packages/web/.next
ENV NODE_ENV=production
USER node
CMD ["npm", "start", "-w", "packages/web"]

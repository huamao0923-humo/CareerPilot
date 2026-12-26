# 從 monorepo 根目錄建置：docker build -f packages/backend/Dockerfile .

FROM node:24-alpine AS manifests
WORKDIR /app
# npm ci 需要所有 workspace 的 package.json 才能對照 lockfile
COPY package.json package-lock.json ./
COPY packages/backend/package.json ./packages/backend/
COPY packages/shared/package.json ./packages/shared/
COPY packages/web/package.json ./packages/web/

FROM manifests AS builder
RUN npm ci --legacy-peer-deps -w packages/backend -w packages/shared
COPY packages/shared ./packages/shared
COPY packages/backend ./packages/backend
RUN npm run build -w packages/backend

FROM manifests AS runner
ENV NODE_ENV=production
RUN npm ci --legacy-peer-deps --omit=dev -w packages/backend && npm cache clean --force
COPY --from=builder /app/packages/backend/dist ./packages/backend/dist
USER node
CMD ["node", "packages/backend/dist/main.js"]

# ========================================
# CareerPilot Monorepo 遷移腳本
# ========================================

# 設定變數
$OldBackendPath = "C:\Users\wayho\Projects\taiwan-sow-backend"
$OldFrontendPath = "C:\Users\wayho\Projects\taiwan-sow-frontend"
$TargetPath = "C:\Users\wayho\OneDrive\Desktop\HumoProject\CareerScope"
$GitRemoteURL = "https://github.com/huamao0923-netizen/CareerPilot.git"

# 錯誤處理
$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "開始 CareerPilot Monorepo 遷移程序" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# ========================================
# Step 1: 建立目錄結構
# ========================================
Write-Host "[1/5] 建立 Monorepo 目錄結構..." -ForegroundColor Yellow

if (Test-Path $TargetPath) {
    Write-Host "  ⚠ 目標路徑已存在: $TargetPath" -ForegroundColor Yellow
    $response = Read-Host "  是否要刪除現有目錄並重新開始？(y/N)"
    if ($response -eq 'y' -or $response -eq 'Y') {
        Write-Host "  正在刪除現有目錄..." -ForegroundColor Red
        Remove-Item -Path $TargetPath -Recurse -Force
        Write-Host "  ✓ 已刪除現有目錄" -ForegroundColor Green
    } else {
        Write-Host "  ✗ 使用者取消操作" -ForegroundColor Red
        exit 1
    }
}

Write-Host "  正在建立目錄結構..." -ForegroundColor White
New-Item -ItemType Directory -Path $TargetPath -Force | Out-Null
New-Item -ItemType Directory -Path "$TargetPath\packages" -Force | Out-Null
Write-Host "  ✓ 目錄結構已建立" -ForegroundColor Green
Write-Host ""

# ========================================
# Step 2: 智慧搬移 Backend
# ========================================
Write-Host "[2/5] 複製 Backend 專案 (排除 node_modules, .git, dist)..." -ForegroundColor Yellow

if (-not (Test-Path $OldBackendPath)) {
    Write-Host "  ✗ Backend 路徑不存在: $OldBackendPath" -ForegroundColor Red
    exit 1
}

Write-Host "  來源: $OldBackendPath" -ForegroundColor White
Write-Host "  目標: $TargetPath\packages\backend" -ForegroundColor White

# 使用 Robocopy 排除不需要的資料夾
$BackendResult = robocopy $OldBackendPath "$TargetPath\packages\backend" /E /XD "node_modules" ".git" "dist" ".next" "coverage" ".turbo" /NFL /NDL /NJH /NJS /NC /NS

if ($LASTEXITCODE -le 7) {
    Write-Host "  ✓ Backend 複製完成" -ForegroundColor Green
} else {
    Write-Host "  ✗ Backend 複製失敗 (Exit Code: $LASTEXITCODE)" -ForegroundColor Red
    exit 1
}
Write-Host ""

# ========================================
# Step 3: 智慧搬移 Frontend
# ========================================
Write-Host "[3/5] 複製 Frontend 專案 (排除 node_modules, .git, .next)..." -ForegroundColor Yellow

if (-not (Test-Path $OldFrontendPath)) {
    Write-Host "  ✗ Frontend 路徑不存在: $OldFrontendPath" -ForegroundColor Red
    exit 1
}

Write-Host "  來源: $OldFrontendPath" -ForegroundColor White
Write-Host "  目標: $TargetPath\packages\frontend" -ForegroundColor White

# 使用 Robocopy 排除不需要的資料夾
$FrontendResult = robocopy $OldFrontendPath "$TargetPath\packages\frontend" /E /XD "node_modules" ".git" "dist" ".next" "coverage" ".turbo" /NFL /NDL /NJH /NJS /NC /NS

if ($LASTEXITCODE -le 7) {
    Write-Host "  ✓ Frontend 複製完成" -ForegroundColor Green
} else {
    Write-Host "  ✗ Frontend 複製失敗 (Exit Code: $LASTEXITCODE)" -ForegroundColor Red
    exit 1
}
Write-Host ""

# ========================================
# Step 4: 初始化 Monorepo 設定
# ========================================
Write-Host "[4/5] 初始化 Monorepo 設定檔..." -ForegroundColor Yellow

# 建立 package.json
$PackageJson = @"
{
  "name": "career-pilot-monorepo",
  "version": "1.0.0",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "dev": "npm run dev --workspaces",
    "build": "npm run build --workspaces",
    "test": "npm run test --workspaces",
    "backend:dev": "npm run dev -w packages/backend",
    "frontend:dev": "npm run dev -w packages/frontend",
    "backend:build": "npm run build -w packages/backend",
    "frontend:build": "npm run build -w packages/frontend"
  },
  "devDependencies": {},
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=9.0.0"
  }
}
"@

Set-Content -Path "$TargetPath\package.json" -Value $PackageJson -Encoding UTF8
Write-Host "  ✓ package.json 已建立" -ForegroundColor Green

# 建立 .gitignore
$GitIgnore = @"
# Dependencies
node_modules
package-lock.json
yarn.lock
pnpm-lock.yaml

# Environment variables
.env
.env.local
.env.development
.env.production

# Build outputs
dist
build
.next
out

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# OS
.DS_Store
Thumbs.db

# Testing
coverage
.nyc_output

# IDE
.vscode
.idea
*.swp
*.swo
*~

# Misc
.turbo
.cache
"@

Set-Content -Path "$TargetPath\.gitignore" -Value $GitIgnore -Encoding UTF8
Write-Host "  ✓ .gitignore 已建立" -ForegroundColor Green

# 建立 README.md
$ReadmeMd = @"
# CareerPilot Monorepo

## 專案結構

\`\`\`
CareerScope/
├── packages/
│   ├── backend/     # NestJS Backend API
│   └── frontend/    # Next.js Frontend
├── package.json     # Monorepo root configuration
└── .gitignore
\`\`\`

## 快速開始

### 安裝依賴
\`\`\`bash
npm install
\`\`\`

### 開發模式
\`\`\`bash
# 同時啟動所有專案
npm run dev

# 單獨啟動 Backend
npm run backend:dev

# 單獨啟動 Frontend
npm run frontend:dev
\`\`\`

### 建置專案
\`\`\`bash
# 建置所有專案
npm run build

# 單獨建置 Backend
npm run backend:build

# 單獨建置 Frontend
npm run frontend:build
\`\`\`

## 技術堆疊

- **Backend**: NestJS, TypeScript, PostgreSQL
- **Frontend**: Next.js, React, TypeScript
- **Monorepo**: npm workspaces
"@

Set-Content -Path "$TargetPath\README.md" -Value $ReadmeMd -Encoding UTF8
Write-Host "  ✓ README.md 已建立" -ForegroundColor Green
Write-Host ""

# ========================================
# Step 5: Git 初始化與推送
# ========================================
Write-Host "[5/5] Git 初始化與推送..." -ForegroundColor Yellow

# 切換到目標路徑
Set-Location $TargetPath

# Git init
Write-Host "  正在執行 git init..." -ForegroundColor White
git init
Write-Host "  ✓ Git 儲存庫已初始化" -ForegroundColor Green

# Git add
Write-Host "  正在執行 git add ..." -ForegroundColor White
git add .
Write-Host "  ✓ 檔案已加入 staging" -ForegroundColor Green

# Git commit
Write-Host "  正在執行 git commit..." -ForegroundColor White
git commit -m "chore: init monorepo structure and migrate projects"
Write-Host "  ✓ 已建立初始 commit" -ForegroundColor Green

# Git branch
Write-Host "  正在設定主分支為 main..." -ForegroundColor White
git branch -M main
Write-Host "  ✓ 主分支已設定為 main" -ForegroundColor Green

# Git remote
Write-Host "  正在加入遠端倉庫..." -ForegroundColor White
git remote add origin $GitRemoteURL
Write-Host "  ✓ 遠端倉庫已加入: $GitRemoteURL" -ForegroundColor Green

# Git push
Write-Host "  正在推送至 GitHub..." -ForegroundColor White
Write-Host "  ⚠ 請注意：如果是第一次推送，可能需要輸入 GitHub 認證資訊" -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✓ 成功推送至 GitHub" -ForegroundColor Green
} else {
    Write-Host "  ✗ 推送失敗 (Exit Code: $LASTEXITCODE)" -ForegroundColor Red
    Write-Host "  可能原因：遠端倉庫已存在內容、認證失敗或網路問題" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "✓ Monorepo 遷移完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "接下來的步驟：" -ForegroundColor Yellow
Write-Host "  1. cd `"$TargetPath`"" -ForegroundColor White
Write-Host "  2. npm install  # 重新安裝所有依賴" -ForegroundColor White
Write-Host "  3. npm run dev  # 啟動開發環境" -ForegroundColor White
Write-Host ""
Write-Host "⚠ 重要提醒：" -ForegroundColor Yellow
Write-Host "  - 記得更新 Backend 和 Frontend 的 .env 設定檔" -ForegroundColor Yellow
Write-Host "  - 確認資料庫連線設定是否正確" -ForegroundColor Yellow
Write-Host "  - 檢查 API URL 和其他環境變數" -ForegroundColor Yellow
Write-Host ""

# CareerPilot Monorepo Migration Script
$OldBackendPath = "C:\Users\wayho\Projects\taiwan-sow-backend"
$OldFrontendPath = "C:\Users\wayho\Projects\taiwan-sow-frontend"
$TargetPath = "C:\Users\wayho\OneDrive\Desktop\HumoProject\CareerScope"
$GitRemoteURL = "https://github.com/huamao0923-netizen/CareerPilot.git"

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "開始 CareerPilot Monorepo 遷移程序" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: 建立目錄結構
Write-Host "[1/5] 建立 Monorepo 目錄結構..." -ForegroundColor Yellow

if (Test-Path $TargetPath) {
    Write-Host "  提示: 目標路徑已存在: $TargetPath" -ForegroundColor Yellow
    Write-Host "  將在現有目錄中繼續操作（不會刪除現有檔案）" -ForegroundColor Yellow
} else {
    Write-Host "  正在建立新目錄..." -ForegroundColor White
    New-Item -ItemType Directory -Path $TargetPath -Force | Out-Null
}

Write-Host "  正在確保 packages 目錄存在..." -ForegroundColor White
New-Item -ItemType Directory -Path "$TargetPath\packages" -Force | Out-Null
Write-Host "  完成：目錄結構已就緒" -ForegroundColor Green
Write-Host ""

# Step 2: 複製 Backend
Write-Host "[2/5] 複製 Backend 專案..." -ForegroundColor Yellow

if (-not (Test-Path $OldBackendPath)) {
    Write-Host "  錯誤: Backend 路徑不存在: $OldBackendPath" -ForegroundColor Red
    exit 1
}

Write-Host "  來源: $OldBackendPath" -ForegroundColor White
Write-Host "  目標: $TargetPath\packages\backend" -ForegroundColor White

$null = robocopy $OldBackendPath "$TargetPath\packages\backend" /E /XD "node_modules" ".git" "dist" ".next" "coverage" /NFL /NDL /NJH /NJS /NC /NS

if ($LASTEXITCODE -le 7) {
    Write-Host "  完成：Backend 複製完成" -ForegroundColor Green
} else {
    Write-Host "  錯誤: Backend 複製失敗" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 3: 複製 Frontend
Write-Host "[3/5] 複製 Frontend 專案..." -ForegroundColor Yellow

if (-not (Test-Path $OldFrontendPath)) {
    Write-Host "  錯誤: Frontend 路徑不存在: $OldFrontendPath" -ForegroundColor Red
    exit 1
}

Write-Host "  來源: $OldFrontendPath" -ForegroundColor White
Write-Host "  目標: $TargetPath\packages\frontend" -ForegroundColor White

$null = robocopy $OldFrontendPath "$TargetPath\packages\frontend" /E /XD "node_modules" ".git" "dist" ".next" "coverage" /NFL /NDL /NJH /NJS /NC /NS

if ($LASTEXITCODE -le 7) {
    Write-Host "  完成：Frontend 複製完成" -ForegroundColor Green
} else {
    Write-Host "  錯誤: Frontend 複製失敗" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 4: 建立設定檔
Write-Host "[4/5] 建立 Monorepo 設定檔..." -ForegroundColor Yellow

$packageJson = @{
    name = "career-pilot-monorepo"
    version = "1.0.0"
    private = $true
    workspaces = @("packages/*")
    scripts = @{
        dev = "npm run dev --workspaces"
        build = "npm run build --workspaces"
        test = "npm run test --workspaces"
        "backend:dev" = "npm run dev -w packages/backend"
        "frontend:dev" = "npm run dev -w packages/frontend"
        "backend:build" = "npm run build -w packages/backend"
        "frontend:build" = "npm run build -w packages/frontend"
    }
    devDependencies = @{}
    engines = @{
        node = ">=18.0.0"
        npm = ">=9.0.0"
    }
}

$packageJson | ConvertTo-Json -Depth 10 | Set-Content "$TargetPath\package.json" -Encoding UTF8
Write-Host "  完成：package.json 已建立" -ForegroundColor Green

$gitignore = @"
node_modules
package-lock.json
yarn.lock
pnpm-lock.yaml
.env
.env.local
.env.development
.env.production
dist
build
.next
out
logs
*.log
.DS_Store
Thumbs.db
coverage
.vscode
.idea
*.swp
.turbo
.cache
"@

Set-Content "$TargetPath\.gitignore" -Value $gitignore -Encoding UTF8
Write-Host "  完成：.gitignore 已建立" -ForegroundColor Green

$readme = @"
# CareerPilot Monorepo

## 快速開始

### 安裝依賴
``````bash
npm install
``````

### 開發模式
``````bash
npm run dev
npm run backend:dev
npm run frontend:dev
``````

### 建置專案
``````bash
npm run build
``````

## 技術堆疊
- Backend: NestJS, TypeScript, PostgreSQL
- Frontend: Next.js, React, TypeScript
- Monorepo: npm workspaces
"@

Set-Content "$TargetPath\README.md" -Value $readme -Encoding UTF8
Write-Host "  完成：README.md 已建立" -ForegroundColor Green
Write-Host ""

# Step 5: Git 初始化
Write-Host "[5/5] Git 初始化與推送..." -ForegroundColor Yellow

Push-Location $TargetPath

Write-Host "  正在執行 git init..." -ForegroundColor White
git init
Write-Host "  完成：Git 儲存庫已初始化" -ForegroundColor Green

Write-Host "  正在執行 git add..." -ForegroundColor White
git add .
Write-Host "  完成：檔案已加入 staging" -ForegroundColor Green

Write-Host "  正在執行 git commit..." -ForegroundColor White
git commit -m "chore: init monorepo structure and migrate projects"
Write-Host "  完成：已建立初始 commit" -ForegroundColor Green

Write-Host "  正在設定主分支為 main..." -ForegroundColor White
git branch -M main
Write-Host "  完成：主分支已設定為 main" -ForegroundColor Green

Write-Host "  正在加入遠端倉庫..." -ForegroundColor White
git remote add origin $GitRemoteURL
Write-Host "  完成：遠端倉庫已加入" -ForegroundColor Green

Write-Host "  正在推送至 GitHub..." -ForegroundColor White
Write-Host "  提示：可能需要輸入 GitHub 認證資訊" -ForegroundColor Yellow
git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host "  完成：成功推送至 GitHub" -ForegroundColor Green
} else {
    Write-Host "  警告：推送失敗 (Exit Code: $LASTEXITCODE)" -ForegroundColor Red
}

Pop-Location

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Monorepo 遷移完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "接下來請執行：" -ForegroundColor Yellow
Write-Host "  cd `"$TargetPath`"" -ForegroundColor White
Write-Host "  npm install" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""

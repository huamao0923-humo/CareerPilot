# CareerPilot 職場天眼

一個網站、兩個入口：**面試館**（面試心得）與**薪資館**（薪資查詢、Offer 比較）。兩邊共用公司頁、帳號、投稿與審核。

| 路徑 | 內容 |
|---|---|
| `packages/web` | 前端：Next.js 15（App Router）、Tailwind CSS 4 |
| `packages/backend` | 後端：NestJS 11、TypeORM、PostgreSQL |
| `packages/shared` | 前後端共用的 API 型別，唯一的合約 |
| `docs/SPEC.md` | 產品規格：公開規則、薪資公式、隱私門檻、審核流程 |

## 在本機執行

需要 Node.js 24 與 Docker（或自備 PostgreSQL 16）。

```bash
# 1. 安裝套件
npm install

# 2. 建立本機資料庫
docker run -d --name careerpilot-db -p 127.0.0.1:5432:5432 \
  -e POSTGRES_USER=careerpilot -e POSTGRES_PASSWORD=careerpilot_local -e POSTGRES_DB=careerpilot \
  postgres:16

# 3. 建立環境變數檔，照檔案裡的說明填寫
cp packages/backend/.env.example packages/backend/.env.local
cp packages/web/.env.example packages/web/.env.local

# 4. 建立資料表、匯入政府資料、寫入職務分類、匯入編輯內容與公開職缺（需依序執行）
cd packages/backend
npm run migration:run
npm run import:official
npm run seed:roles
npm run import:editorial
npm run import:jobs
cd ../..

# 5. 啟動前後端
npm run dev
```

網站在 <http://localhost:3000>，後端在 <http://localhost:3001>。

新網站沒有任何面試心得或網友薪資，這是正常的。不要用假投稿填補。

## 命令列

都在 `packages/backend` 執行：

| 指令 | 用途 |
|---|---|
| `npm run migration:run` | 建立或更新資料表 |
| `npm run import:official` | 匯入上市櫃公司、非主管薪資與勞動部職類薪資，可重複執行；政府每年更新後再跑一次 |
| `npm run seed:roles` | 寫入職務分類，可重複執行；第一次要在 `import:official` 之後 |
| `npm run import:editorial` | 匯入 `src/editorial/data/` 的編輯內容，可重複執行；第一次要在 `seed:roles` 之後。匯入後為待審，核可才會公開 |
| `npm run import:jobs` | 匯入台灣就業通公開職缺，整批取代，約一分鐘；建議每天一次。筆數比上次少一半以上會中止；確認來源真的減少後，加上 `-- --allow-shrink` 放行 |
| `npm run seed:dev` | 建立本機測試帳號與虛構公司，之後可用前端的 `/dev` 一鍵登入；只能對本機、而且沒有其他帳號的資料庫執行。跑過的資料庫含有公開密碼的管理員帳號，不可搬到正式環境 |
| `npm run user:promote -- <email>` | 把已註冊的帳號設為最高管理員，之後可進入 `/admin`；管理員與審核員在後台的會員頁設定 |

## 檢查

```bash
npm run lint -w packages/backend
npm run type-check -w packages/backend
npm test -w packages/backend
npm run test:e2e -w packages/backend
npm run lint -w packages/web
npm test -w packages/web
npm run build -w packages/web
```

`test:e2e` 每次都會清空它使用的資料庫，所以只接受名稱以 `_test` 結尾的資料庫。先建立一個，再指定連線：

```bash
docker exec careerpilot-db createdb -U careerpilot careerpilot_test
export TEST_DATABASE_URL=postgres://careerpilot:careerpilot_local@127.0.0.1:5432/careerpilot_test
```

## 正式環境

**必須使用全新的空資料庫。** 這一版不讀取、也不遷移舊網站的資料庫；不要把 `DATABASE_URL` 指向它。

後端必填：

| 變數 | 說明 |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | 新資料庫的連線字串。非本機主機一律使用 TLS 並驗證憑證，憑證無法驗證時會連不上 |
| `JWT_SECRET` | 至少 32 字元的隨機字串，過短會拒絕啟動，不可沿用舊網站的 |
| `INTERNAL_API_KEY` | 隨機字串，前後端必須相同 |
| `WEB_URL` | 網站網址，用在信件連結與第三方登入的回呼網址。必須是訪客實際使用的主機名稱；`www` 或平台預設網域要轉址過來，否則第三方登入會失敗 |

`RESEND_API_KEY` 與 `MAIL_FROM` 沒有設定時網站仍可運作，但不會寄出重設密碼與請作者確認的信，忘記密碼的人就無法登入。

`GOOGLE_CLIENT_ID`／`GOOGLE_CLIENT_SECRET` 與 `LINE_CHANNEL_ID`／`LINE_CHANNEL_SECRET` 沒有設定時，不顯示對應的登入按鈕。到 Google Cloud Console 與 LINE Developers 申請，並登錄回呼網址 `<WEB_URL>/api/auth/oauth/google/callback`、`<WEB_URL>/api/auth/oauth/line/callback`。上線前要把 LINE channel 改成 Published、Google 應用程式改成 In production，並用一個沒有後台權限的帳號實測；否則只有開發者自己登得進去。

`OPEN_ACCESS_UNTIL` 是全站免費閱讀面試全文的最後一天（台灣日期，例如 `2027-12-31`，含當天）。沒有設定或過期後，會自動恢復成投稿解鎖。

前端必填：

| 變數 | 說明 |
|---|---|
| `BACKEND_INTERNAL_URL` | 後端網址，只在伺服器端使用 |
| `INTERNAL_API_KEY` | 與後端相同 |
| `NEXT_PUBLIC_APP_URL` | 網站網址。**建置時**就要設定，之後修改需要重新建置 |

部署步驟：

1. 後端依 `railway.toml` 以 `packages/backend/Dockerfile` 建置，每次部署前會自動執行 migration。
2. 第一次部署後，匯入政府資料、職務分類與編輯內容：在本機設定 `NODE_ENV=production` 與新資料庫的 `DATABASE_URL`，執行 `import:official`，再依序執行 `seed:roles`、`import:editorial` 與 `import:jobs`。職缺每天都會變，`import:jobs` 要另外設定每日排程。
3. 前端執行 `npm run web:build` 與 `npm start -w packages/web`，或部署到支援 Next.js 的平台。前方必須有代理，並附加 `X-Forwarded-For`；代理改用其他標頭時，以 `CLIENT_IP_HEADER` 指定，而且代理一定要覆寫那個標頭，否則訪客可以偽造 IP 避開限流。
4. 在網站註冊管理員的帳號，再用 `user:promote` 升級。

限流次數存在後端的記憶體，目前只適合執行單一後端。

上線前還要補上 `/privacy`、`/terms`、`/guidelines` 裡標示〔待填〕的內容，並請律師確認。

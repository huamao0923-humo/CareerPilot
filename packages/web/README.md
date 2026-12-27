# 前端（Next.js 15 App Router）

規格見 `docs/SPEC.md`，API 型別見 `packages/shared/index.d.ts`。

## 環境變數（`.env.local`）

| 名稱 | 用途 |
|---|---|
| `BACKEND_INTERNAL_URL` | 後端位址，只在伺服器端使用；預設 `http://127.0.0.1:3001` |
| `INTERNAL_API_KEY` | 與後端相同的金鑰；後端憑它採信 `x-client-ip` 來限流 |
| `CLIENT_IP_HEADER` | 前方代理寫入訪客 IP 的標頭，例如 `x-real-ip`；預設取 `x-forwarded-for` 的最後一個位址 |
| `NEXT_PUBLIC_APP_URL` | 對外網址，用於 canonical 與 sitemap；建置時就會寫入 |

正式環境前方必須有代理，並且會附加 `X-Forwarded-For`，或覆寫 `CLIENT_IP_HEADER` 指定的標頭；否則訪客可以偽造 IP。

## 列表頁不要加 `loading.tsx`

在 Next.js 15.5.31 的正式建置，`/salary`、`/interview`、`/companies` 有 `loading.tsx` 時，同一頁的搜尋與換頁常常停住：伺服器已回應，網址和畫面卻不更新。升級 Next.js 後若要加回來，請先以正式建置反覆測試搜尋與換頁。

## 資料怎麼拿

- Server Component 用 `lib/backend.ts`：`getPublic`（共用快取，只放官方資料與統計）、`getForVisitor`（依身分或搜尋條件而不同，或含有投稿內容，不快取）、`getForMember`（需登入）。`null` 只代表 404，其他失敗一律拋出。
- 瀏覽器用 `lib/api.ts`，經 `app/api/[...path]` 的允許清單轉給後端；錯誤用 `readableError` 轉成中文。
- 登入 token 只存在 httpOnly cookie，不會交給瀏覽器端程式。第三方登入走 `app/api/auth/oauth`，規則見 `docs/SPEC.md`「第三方登入」。

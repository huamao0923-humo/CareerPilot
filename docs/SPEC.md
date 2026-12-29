# 重建規格

一個網站、兩個入口：**面試館**（`/interview`）與**薪資館**（`/salary`）。公司頁、帳號、投稿、審核共用。

API 型別以 `packages/shared/index.d.ts` 為唯一合約，前後端都不得私自增減欄位。

## 原則

1. **不造假。** 不得有假投稿、假數字、寫死的統計或「真實評論」這類無法證明的文案。沒有資料就顯示空狀態。
2. **政府資料與網友投稿分開呈現。** 每個政府數字都要標示來源與年度。全公司中位數不可寫成某職務的薪資。站方推估是第三種，要標明是推估並寫出算法，見「薪資推估」。
3. **匿名是伺服器的責任。** 公開 API 不回傳作者、userId、email、暱稱、精確時間、原始薪資或內部 submission id。
4. **統計免費，深度內容用投稿交換。** 免費開放期間（`OPEN_ACCESS_UNTIL`）全文也免費，不需登入。
5. **先審後上。** 未審核內容不公開、不計入統計。編輯整理的內容也一樣，見「編輯內容」。

## 網址

| 路徑 | 內容 |
|---|---|
| `/` | 選擇入口：面試館、薪資館 |
| `/interview` | 依公司、職務、結果瀏覽面試心得 |
| `/interview/[publicId]` | 單篇心得；未解鎖只給預覽 |
| `/interview/roles`、`/interview/roles/[slug]` | 有準備內容的職務清單；單一職務的面試準備 |
| `/salary` | 上市櫃非主管薪資中位數查詢與排行，以及職務薪資入口 |
| `/salary/roles/[slug]` | 單一職務：網友統計 + 勞動部各行業薪資 |
| `/salary/map` | 各縣市、各年齡層年薪中位數地圖；年薪落點計算（只在瀏覽器計算） |
| `/salary/offer` | Offer 比較工具，免登入，資料不上傳 |
| `/companies`、`/companies/[id]` | 公司搜尋；公司頁有總覽、面試、薪資、工作體驗四個分頁（`?tab=`） |
| `/jobs` | 台灣就業通公開職缺的縣市、鄉鎮市區地圖與列表，每筆連到原始頁面 |
| `/share` | 一張短表單，`?from=interview` 或 `?from=salary` 決定先展開哪一段 |
| `/progress` | 我的應徵紀錄（需登入，不收錄）：自己的進度清單、更新結果、刪除 |
| `/progress/new` | 進度回報表單；`?company=<id>&role=<slug>` 帶好公司與職務 |
| `/workplace/new` | 工作體驗回報表單（需登入，不收錄）；`?company=<id>` 帶好公司，填過的會帶出上次的回答 |
| `/verify-email` | 按下按鈕才驗證，避免信箱的連結掃描用掉連結 |
| `/login`、`/register`、`/forgot-password`、`/reset-password` | 帳號；登入與註冊頁另有 Google、LINE 按鈕（設定金鑰後才出現） |
| `/register/complete` | 第一次用第三方登入、對方沒有提供 Email 時補填 |
| `/profile` | 兩個分頁。個人資料（預設）：個人身分、工作經歷、登入方式、刪除帳號；投稿紀錄（`?tab=records`）：解鎖期限、我的投稿與狀態、確認內容、刪除投稿、我的工作體驗、我的問答 |
| `/admin` | 後台，有自己的版面（不顯示前台導覽列與頁尾）。總覽與六種審核清單給 MODERATOR 以上；`/admin/companies`、`/admin/members`、`/admin/logs` 給 ADMIN 以上；`/admin/members/[id]` 僅 OWNER |
| `/sources` | 資料來源總表：每個政府資料集用在哪裡、授權條款、編輯整理與推估的規則、地圖出處 |
| `/privacy`、`/terms`、`/guidelines` | 政策頁，標示「草案，待律師確認」 |
| `/dev` | 測試入口與一鍵登入。檔名是 `*.dev.tsx`、`*.dev.ts`，只有 `next dev` 認得，正式建置沒有這條路由（CI 會檢查） |

舊網址以 `next.config.ts` 永久轉址：`/latest-news`、`/interviews/:id` → `/interview`；`/salary-rank`、`/work-shares/:id` → `/salary`；`/strategy` → `/salary/offer`；`/create-post` → `/share`；`/company/:id` → `/companies`。

## 用詞

畫面上，分類選單（`role`）一律叫「職稱」，使用者自己填的 `jobTitle` 一律叫「職務」。本文件與程式註解沿用舊稱，把 `role` 寫成職務、`jobTitle` 寫成職稱。

## 資料表（`synchronize` 永遠關閉，只用 migration）

- `users`：email、password（`select: false`；只用第三方登入的帳號為 null）、nickname、role、accessUntil、tokenVersion、重設密碼 token **雜湊**與到期。
- `user_profiles`、`user_experiences`：個人身分與工作經歷，見「個人資料」。
- `user_identities`：userId、provider（google / line）、subject；provider + subject 唯一，userId + provider 唯一。見「第三方登入」。
- `companies`：name、shortName、taxId、stockCode、market（TWSE 上市 / TPEX 上櫃 / EMERGING 興櫃 / PUBLIC 公開發行，其他為 null）、industry、capital、address、websiteUrl、sizeBand、sizeBasis、sizeAsOf（員工規模，見「公司清冊」；三欄同時有值或同時為空）、status（ACTIVE / PENDING）、createdByUserId。
- `official_salaries`：companyId + year 唯一；非主管平均、中位數與變動百分比（元）、source（OPENAPI / MOPS）。
- `occupation_wages`：year + industryCode + occupation 唯一；受僱人數、月經常性薪資、全年薪資（元）。
- `job_roles`（另有「其他職稱」供投稿選用，沒有薪資頁）：slug、name、category、aliases、occupationName（對應勞動部職類，可空）。
- `submissions`：publicId（uuid）、userId、companyId、roleId、jobTitle、city、status、disputed、confirmationRequestedAt、authorConfirmedAt、accessGrantedAt、moderationNote、publishedAt。
- `interview_reports`、`salary_reports`：各自與 submission 一對一；**各有自己的 publicId**。
- `job_openings`：台灣就業通職缺編號為主鍵；每次匯入整批取代。
- `content_reports`（檢舉）、`moderation_logs`。
- `editorial_items`：五種編輯內容共用一張表，見「編輯內容」。

新系統使用全新的空資料庫，不讀寫、不遷移舊資料庫。

## 薪資公式（只在後端計算一次）

```
保障年薪 = 月底薪 × (12 + 保障年終月數)
總年薪   = 保障年薪 + 三節獎金 + 變動獎金與分紅 + 股票
```

獎金、股票都是**年度金額（元）**，只有保障年終用月數。Offer 工具在瀏覽器用同一公式。

合理範圍：月底薪 10,000–2,000,000；保障月數 0–24；其他年度金額 0–50,000,000；一律整數（月數可一位小數）。

## 隱私與樣本門檻

樣本以**不同作者**計算，只算 PUBLISHED。

- 公司或職務的中位數：至少 3 人；P25 / P75：至少 5 人。未達門檻，數字與人數一律為 null：API 與畫面都不透露目前幾人、還差幾人，改放站方推估（見「薪資推估」）。首頁的全站投稿人數未滿 3 人時也不顯示，否則能反推。
- 公司薪資列表：該公司至少 3 位作者才列出；列出時只給區間（總年薪 10 萬為一級、年資區間），不給原始數字。
- 一次投稿同時含面試與薪資時，兩邊公開資料不得互相連結或提示。薪資在通過後隨機延後 1–7 天才公開並計入統計（`salary_reports.visibleFrom`），恢復上架時重新計算。
- 3–4 人時，年薪統計四捨五入到 10 萬、月底薪到 5,000，並標明為約略值；5 人以上為 1 萬與 1,000。中位數可能正好是某一人的數字，所以不公開精確值。
- 公開時間只到月份。

## 薪資推估

網友統計未達門檻時，用政府資料算一個推估值先頂著；達到門檻後就不再提供。推估不計入任何統計，不和網友投稿混算，畫面固定標示「站方推估，不是網友投稿」並寫出算法、年度與來源。算不出來就不顯示，不放佔位數字。

**職務頁**：該職類在各行業的平均全年薪資，依受僱人數加權平均，取到萬元。沒有對應職類的職務不推估。

**公司頁薪資分頁**：每個職務一個範圍。

```
公司倍數 = 公司年薪中位數 ÷ 同一行業大類上市櫃公司年薪中位數的中位數
下限     = 該職類在該行業大類的平均全年薪資 × min(公司倍數, 0.9)
上限     = 該職類在該行業大類的平均全年薪資 × max(公司倍數, 1.1)
```

- 兩個數字要用同一個行業大類。例如半導體公司和全體製造業比，不和半導體業比，因為勞動部的職務薪資是全體製造業的平均。
- 公司中位數比同業高，可能是每個職務都給得多，也可能只是高薪職務比較多，政府資料分不出來。所以範圍從「和行業平均一樣」涵蓋到「差距全部算進來」，並至少抓上下一成，向外取到 5 萬元。
- 公司倍數超過 2（例如台積電、聯發科）時上限抓不準，只給下限，寫成「N 萬元以上」。低於 0.5、公司沒有中位數，或同一大類有中位數的公司不到 5 家時不給範圍，只列行業平均並說明原因。
- 下限不低於該年基本工資的一整年（2024 年為 27,470 × 12，取 35 萬元）。
- 證交所產業別對應勞動部行業大類，寫在 `packages/backend/src/companies/salary-estimate.ts`。涵蓋多個大類的產業（生技醫療、數位雲端、通信網路、建材營造、綠能環保、油電燃氣、文化創意、居家生活、運動休閒、農業科技、其他）不對應，不推估。產業別有對應、但本業明顯不同的公司（旅行社、造船、汽車銷售等）列在同一個檔案的排除清單。
- 只列該行業受僱人數滿 1,000 人的職類；對應同一個職類的職務合併成一列。電機、硬體、韌體工程師只列在電子與電機類公司，IC 設計只列在半導體業。
- 每年更新勞動部資料時，要一起更新基本工資下限。

## 解鎖

- 投稿經審核通過，作者的 `accessUntil` 從「現在、原期限、免費開放最後一刻」三者最晚的一個起加 14 天；每篇只給一次，由 `accessGrantedAt` 保證。
- 未解鎖：面試心得只回傳前 60 字與題目數。截斷在**伺服器**做。
- 作者本人與 MODERATOR 可看全文。
- 不使用 T 幣。
- 免費開放：`OPEN_ACCESS_UNTIL`（台灣日期，含當天）之前所有人可看全文，包含未登入者。未設定或過期即恢復上述規則。期間通過的投稿照樣給 14 天，從開放結束後才起算，不會在免費期間白白用掉；事後把開放日期延後，已經給的天數不會跟著順延。`/stats/overview` 的 `openAccessUntil` 供頁面切換文案。

## 匿名補強

同一家公司公開的面試心得**未滿 3 位作者**時（人資手上有面試名單，可能認得出是誰）：

- 公開 API 的 `jobTitle`、`city` 為 null，`interviewPeriod`、`publishedPeriod` 只到半年（`YYYY-H1`／`YYYY-H2`）。滿 3 位後才顯示職稱、城市與月份。
- 作者數只算 Email 已驗證的帳號，同一個信箱（`+` 別名、Gmail 的點）算一人，否則隨手註冊兩個帳號就能讓別人的內容變精確。未驗證作者的心得照樣公開。
- 隱藏的欄位不能從別的地方推出來：關鍵字不比對被隱藏的職稱；清單依**畫面上看得到的期間**排序（H1 當作 6 月、H2 當作 12 月），同期間內依亂數 publicId。
- 所有訪客看到的都一樣，包括作者與審核員；他們在 `/profile`、`/admin` 看得到完整內容。

## 進度回報

一筆是「一位使用者在一家公司、一個職務、一關」的結果，全部點選，沒有文字欄。同一筆也是本人的私人應徵紀錄。

**表** `progress_reports`：id、userId（CASCADE）、companyId、roleId、stage、outcome、month、waitingSince（date，可空）、waitBand（可空）、salaryTiming（可空）、shareInStats（預設 false）、reviewStatus（PENDING / INCLUDED / EXCLUDED，預設 PENDING）、version（預設 1）、createdAt、updatedAt。

- `waitingSince` 只在 WAITING 時有值，介於一年前到今天，用來顯示「已等幾天」；有結果後清空。`month` 不可晚於本月、不可早於兩年前。WAITING 的 month 由 waitingSince 取得。
- 每人最多 200 筆。清單上沒有的公司可以直接新增，見「使用者新增的公司」。
- **單筆永遠不公開。** 沒有同意計入的，審核員也看不到。
- 計入統計的條件：`shareInStats`、作者 Email 已驗證、reviewStatus = INCLUDED、公司 ACTIVE，四項都要。
- 計入統計的欄位有任何變動（含重新勾選同意）：version 加一、退回 PENDING。內容完全相同時不變。
- 審核員每週處理一次待審清單。可以一次計入整頁看過的回報，但要帶每筆的 version，不符就略過並回報筆數。每筆寫入 `moderation_logs`（`progressReportId`，可空，刪除時清空）；INCLUDE、EXCLUDE 為新的動作。PENDING 可 INCLUDE 或 EXCLUDE，INCLUDED 可 EXCLUDE，EXCLUDED 可 INCLUDE。

**統計**（`GET /companies/:id/progress`）

- 分成投履歷後（APPLIED）與測驗或面試後（其他三關），兩者的等待時間性質不同，不混在一起。
- 每個範圍、每個階段，每人只取最近一筆已有結果的回報（依 month、id）。WAITING、WITHDRAWN 不算有結果。人數為不同信箱數（`+` 別名、Gmail 的點視為同一個）。
- NO_REPLY 的等待級距視為 OVER_30，否則只算到有回覆的人，等待時間會偏短。
- 公司滿 3 人：人數級距與等待中位數所在的級距（偶數取較低者）。滿 5 人：各級距與各結果的比例，四捨五入到 10%。
- 公司加職務：滿 5 人才出現，只算面試後。同產業：滿 5 人才出現。薪資揭露時機：公司滿 5 人回答才出現，只算有結果的回報。「其他職稱」不單獨成一組。
- **大範圍減去小範圍不能剩 1 到 4 人。** 公司減去已顯示的職務，或產業減去已顯示比例的公司，若只剩 1 到 4 人，就能算出他們的內容，此時不顯示職務那一塊，或不顯示產業的該階段。
- 「超過 30 天」與 NO_REPLY 只在該月 1 日距今已超過 30 天時才能選。
- 已知限制：統計是即時的，持續比對同一家公司的前後變化，推得出新增那一筆的等待級距與結果，但沒有身分、職稱或日期。第一階段接受，並在隱私頁寫明；每週集中審核可降低影響。
- **未達門檻只寫「人數還不夠」，API 與畫面都不透露目前幾人、還差幾人。** 人數只給 3-4、5-9、10-19、20+ 四級，不給精確值。
- 畫面註明：由網友自行回報、不含還在等的人、不代表公司的正式時程。

## 工作體驗

在職或離職 3 年內的人，點選回報一家公司的企業文化（3 題）、職涯發展（3 題）、教育訓練（4 題）。只問事實，沒有文字欄，也不收職務與部門：公司加職務容易認出是誰。

**不合成總分，三項也不各自打分數。** 日後會收企業廣告，總分最容易被懷疑是花錢買的。廣告主不能影響這裡的內容、順序或是否顯示；企業自述要另外一區並標示清楚。

**表** `workplace_reports`：id、userId（CASCADE）、companyId、employment（CURRENT / FORMER）、十題各一欄（YES / PARTLY / NO，可空，YES 對員工最有利）、reviewStatus、version、createdAt、updatedAt。userId + companyId 唯一；至少回答一題。題目清單在 `common/enums.ts`，題目與選項文字在前端 `lib/workplace.ts`。改變選項的意思時要換新的題目欄位，不能沿用舊回答。

- `PUT /me/workplace/:companyId` 沒填過就新增，填過就整筆覆蓋。每人最多 10 家。清單上沒有的公司用 `POST /me/workplace` 新增，見「使用者新增的公司」。
- 送出就是同意計入統計，沒有私人紀錄的用途。單筆永遠不公開。
- 計入條件：作者 Email 已驗證、reviewStatus = INCLUDED、公司 ACTIVE。內容有任何變動：version 加一、退回 PENDING。
- 審核與進度回報相同：整頁計入或不計入，帶 version，寫入 `moderation_logs`（`workplaceReportId`，可空，刪除時清空）。審核員另外看得到這家公司近 30 天新增幾筆，用來判斷公司自己灌水。
- 統計（`GET /companies/:id/workplace`）每題各自計算人數，同一個信箱算一人、取最近更新的一筆。滿 3 人：人數級距與中位數（偶數取較有利者）。滿 5 人：比例，四捨五入到 10%。未達門檻的題目不出現，不透露目前幾人。
- 已知限制：和進度回報一樣，持續比對前後變化推得出新增那一筆的回答，但沒有身分。回報不會因為過了幾年自動淘汰。

## 職務問答

放在 `/interview/roles/[slug]`，不放公司頁，也不另開討論區。

**表** `qa_posts`：提問與回答共用。id、publicId、userId（CASCADE）、roleId、kind（QUESTION / ANSWER）、parentId（自我參照，CASCADE，可空）、practiceQuestion（可空）、body、workedInRole、yearsBand（可空）、status（同投稿四種）、moderationNote、publishedAt、createdAt、updatedAt。CHECK：QUESTION 的 parentId 與 practiceQuestion 皆空；ANSWER 恰有一個。

- 回答有兩種對象：已公開的網友提問，或該職務目前已核可的準備內容中的某一題（以題目全文比對）。練習題改寫或下架後，對應回答不再公開，但作者仍看得到。
- 提問 5–100 字，回答 10–300 字，先審後上。內文不得有網址；不寫公司名稱、人名、考題原文，由審核員把關。
- 狀態變更同投稿：PENDING → PUBLISHED / REJECTED；PUBLISHED → HIDDEN → PUBLISHED。提問未公開時，底下的回答不公開。審核動作鎖住該筆。
- 公開 API 不含暱稱、作者編號或「這是同一人」的提示；時間只到月份；同月份依亂數 publicId 排序。
- 「擔任過這個職稱」與年資是回答者自己填的，畫面標明未查證。
- **提問的收件上限** `QA_DAILY_QUESTIONS`（預設 20，0 為關閉提問）：台灣時間當天的提問數，或待審提問數，任一達到就暫停收提問。每人待審中的提問最多 3 則、回答最多 10 則。回答不受收件上限影響。
- 不給閱讀期限、不給積分。不計入任何投稿統計。
- 檢舉沿用 `content_reports`：加上可空的 `qaPostId`，`submissionId` 改為可空，兩者恰有一個。`moderation_logs` 加上可空的 `qaPostId`。
- 站方不假扮網友提問或回答。沒有提問時就邀請訪客回答練習題，不放假內容。

## Email 驗證

- `users` 加 `emailVerifiedAt`、驗證 token **雜湊**與到期（24 小時）。註冊時寄驗證信，`/progress` 與 `/profile` 可以重寄（限流）。用重設密碼連結成功改密碼，也視為已驗證。
- 按下驗證時必須登入該帳號，沒登入會先導到登入頁。只收得到信、但登入不了的人不能驗證：否則別人用你的 Email 註冊，你誤按連結後，對方的登入方式就會一直有效。
- 未驗證的帳號仍可使用所有功能，只是進度回報不計入統計。沒有設定郵件金鑰時略過寄信並如實告知。
- 日誌不記 email 與 token。寄信失敗不影響註冊。

## 個人資料

會員在 `/profile` 自己填的身分與工作經歷。**只有本人看得到**：公開 API、投稿、後台都不得回傳，也不計入統計。之後要用在別處（例如帶入投稿表單）時，先確認不會讓匿名投稿連回本人。

- `user_profiles`（userId 為主鍵，CASCADE）：jobStatus（EMPLOYED / OPEN / SEEKING / STUDENT）、roleId、yearsExperience（0–60）、city，全部可空。暱稱仍存在 `users`。`PUT /me/profile` 整筆覆蓋，暱稱一起存。
- `user_experiences`（userId，CASCADE）：companyName、jobTitle、startMonth、endMonth（null 表示在職）、description。每人最多 30 筆。公司只存名稱，不連到 `companies`，所以不會產生待審的新公司。
- 不另外送審：內容不公開。

## 第三方登入

Google 與 LINE，OpenID Connect 授權碼流程加 PKCE、state、nonce。環境變數 `GOOGLE_CLIENT_ID`／`GOOGLE_CLIENT_SECRET`、`LINE_CHANNEL_ID`／`LINE_CHANNEL_SECRET` 成對設定，只設一半會拒絕啟動，都沒設定就不顯示按鈕。回呼網址是 `<WEB_URL>/api/auth/oauth/<google|line>/callback`，要和對方後台登錄的完全一致。

- 只存對方的使用者識別碼。Google 只要求 Email；LINE 只要求識別碼，第一次登入由使用者自己填 Email，當作未驗證並寄驗證信。不取得姓名與照片，暱稱自動產生。
- id_token 由後端直接向對方的固定網址換取，檢查 iss、aud、exp、nonce；依 OpenID Connect Core 3.1.3.7 不另驗簽章。
- state、nonce、code_verifier 放在 httpOnly cookie（10 分鐘），前端比對 state 後才送往後端。
- **自動連到既有帳號**只限 Google 仍能保證是信箱主人的情況：已驗證的 `@gmail.com`，或帶 `hd` 的 Workspace 信箱。其他情況 Email 已被使用就回 409，請使用者先用原本的方式登入，再到帳號頁連結。
- 自動連結時，既有帳號若從沒驗證過 Email，可能是別人先占用的：清掉密碼與其他連結，`tokenVersion` 加一。用重設密碼信設定密碼時，同樣移除未驗證帳號原有的連結。
- 在帳號頁連結或解除。只能由本站頁面發起；第三方帳號已屬於別人時回 409；最後一種登入方式不能解除。
- 沒有密碼的帳號可用忘記密碼設定。刪除帳號時沒有密碼可驗，改由畫面要求輸入「刪除」。
- LINE、Facebook、Instagram 的內建瀏覽器裡不顯示 Google 按鈕，改請訪客換瀏覽器，因為 Google 會拒絕在那裡登入。
- 按鈕的顏色與標誌依 Google 與 LINE 的品牌規範，不套用站內配色。

## 首頁與邀請連結

- 首頁兩個主要動作：「查一家公司」（搜尋框）與「回報我的進度」。
- 首頁可直接輸入年薪，看落在全國哪個區間；只在瀏覽器計算。
- 來源說明從簡：數字旁只留一行「來源：機構簡稱，年度」，同一張卡只標一次。完整名稱、授權與規則放在 `/sources`，每頁頁尾都有連結。
- 公司頁與職務頁可以複製邀請連結，已帶好公司或職務：`/share?from=interview&company=<id>`、`/progress/new?company=<id>`、`/interview/roles/<slug>`。連結不含邀請人的任何資訊。

## 審核

狀態：PENDING → PUBLISHED / REJECTED；PUBLISHED → HIDDEN → PUBLISHED。

- 任何人（免登入）可檢舉公開內容；檢舉不會自動下架。
- 審核員可：通過、退回、下架、恢復、標註「涉及爭議」、請作者確認內容、結案檢舉。每個動作寫入 `moderation_logs`。
- 請作者確認：設定 `confirmationRequestedAt`、寄信（沒有郵件金鑰時略過並記錄），作者在 `/profile` 按確認。
- 作者新增的公司為 PENDING，不出現在搜尋與列表；首次通過其投稿時轉 ACTIVE。

## 後台管理

三種身分，沒有權限時頁面回 404：

| 身分 | 可以做的事 |
|---|---|
| **審核員**（MODERATOR） | 審核內容 |
| **管理員**（ADMIN） | 另外可以管理公司與會員、停用帳號、任免審核員、看操作紀錄 |
| **最高管理員**（OWNER） | 另外可以任免管理員，以及查看某位會員寫的所有投稿與問答 |

最高管理員只能用 `user:promote` 從命令列設定，後台不能任免。管理員與審核員在會員頁設定，對方的 Email 要先驗證。

- **公司**：可改簡稱、產業、網址；沒有統一編號的公司才能改名。改過的欄位記在 `companies.editedFields`，`import:official`、`import:registry` 重跑時不覆蓋。前台快取最多 5 分鐘。待審的公司可以公開，或併入已公開的公司；合併後原本那筆刪除，無法復原。
- 待審公司如果只出現在沒有同意計入的應徵紀錄裡，後台不列出、不計數、直接打編號也是 404，避免讓人知道有人在應徵那家。
- **會員**：顯示 Email、暱稱、身分、加入日期與投稿數量，管理員看不到是哪些內容。不能變更自己或最高管理員；管理員之間不能互相變更；審核員與管理員要先取消身分才能停用。
- **會員內容**（`/admin/members/[id]`，僅最高管理員）：列出這位會員現有的投稿、提問與回答，不分審核狀態，可以直接處理。不列出應徵紀錄、工作體驗與個人資料，因為填寫時已承諾站方看不到是誰的；審核頁面也不顯示作者。
- **停用帳號**：`users.suspendedAt`。停用後不能登入（403），已登入的立即失效；已公開的內容不會自動下架。原因必填，只留在操作紀錄。停用的人無法自行登入刪除帳號，要求刪除時由站方處理。
- 管理員也可以從投稿或問答直接停用作者。畫面、回應與操作紀錄都不寫出是哪個帳號；但停用後會員頁看得到誰被停用，管理員可能因此推得出來，隱私權頁有說明。
- **操作紀錄**：讀 `moderation_logs`，加上可空的 `companyId`、`memberId`。進度回報與工作體驗只列動作，不列公司。

## 編輯內容

冷啟動用的內容，分五種（`kind`），和政府資料、網友投稿分開呈現，不計入任何投稿統計：

| kind | 一筆是什麼 | 出現在 | 畫面標示 |
|---|---|---|---|
| `DEPARTMENTS` | 一家公司的全部部門 | 公司頁總覽、公司搜尋與篩選 | 來源、資料時間；歷史資料寫「可能已改組」 |
| `HIRING_GUIDE` | 一家公司對一種應徵對象的官方流程 | 公司頁面試分頁 | 編輯整理、來源、查證日期；超過 180 天寫「可能過時」 |
| `COMPANY_GUIDE` | 一家公司的導覽文章 | 公司頁總覽 | 編輯整理、來源、撰寫日期 |
| `COMPANY_NOTES` | 一家公司的面試與薪資重點，每則附出處，可標部門類別 | 公司頁面試與薪資分頁 | 編輯整理、來源、整理日期 |
| `ROLE_PREP` | 一個職務的面試準備 | `/interview/roles/[slug]` | 編輯整理；題目標「編輯自擬，非企業考題」 |

**資料表** `editorial_items`：id、kind、itemKey（kind + itemKey 唯一）、companyId（可空）、roleSlugs（text[]）、payload（jsonb）、contentHash、status（PENDING / PUBLISHED / WITHDRAWN）、reviewedAt、reviewedByUserId（可空，刪帳號時清空）、note、createdAt、updatedAt。以**新增的 migration** 建立，不改動基準 migration。公開查詢一律以 `status = 'PUBLISHED'` 為條件；公開 API 不回傳審核狀態、審核員、`needsReview`、`factsUsed` 或 `evidence`。

**匯入** `import:editorial`：讀 `packages/backend/src/editorial/data/` 的五個 JSON，全程在一個交易內。這些檔案進 repo 後就是唯一來源，要改內容就改檔案再匯入。

- itemKey：公司類用股票代號（招募流程再加應徵對象），沒有股票代號的公司重點用統一編號，職務準備用 slug。
- 以股票代號找公司，公司重點也可以用 `taxId`（`stockCode` 寫 null，需先跑過 `import:registry`）。公司重點每則的 `department` 是部門類別代碼，不分部門時可省略；整理日期用檔案的 `writtenAt`，個別公司重寫時可在該公司另寫一個；代號、職務 slug、類別代碼找不到，或網址不是 http(s)、必填欄位缺漏、檔案內鍵值重複、清單是空的，都整批失敗並列出是哪幾筆。**不自動建立公司。**
- 沒有股票代號的公司（趨勢科技、Google）其招募流程與導覽略過並列出。
- 內容沒變：不動審核狀態。內容變了：PUBLISHED 退回 PENDING；WITHDRAWN 維持 WITHDRAWN（下架的內容不能因重新匯入而復活）。
- 檔案裡已移除的項目：從資料庫刪除，但 WITHDRAWN 保留。
- 結束時印出新增、更新、未變、刪除、略過的筆數。連跑兩次，第二次全部是「未變」。

**審核** 在 `/admin` 的編輯內容清單。只有核可與下架兩個動作，逐筆進行，沒有整批核可。審核員的帳號就是審核人。動作要帶審核員看到的 `contentHash` 與 `status`，和資料庫不符回 409，避免用舊畫面核可或讓已下架的內容重新公開。每個動作寫入 `moderation_logs`（加上可空的 `editorialItemId`）。

**部門** 有 14 個通用類別，連同對應職務放在程式常數檔。不請投稿者填部門，因為公司加部門容易認出是誰。公司搜尋的關鍵字也比對部門名稱；只靠部門比對到時回傳 `matchedDepartment`，排在公司名稱符合者之後。沒有部門資料的公司不顯示這個區塊。

沒有已核可內容時，區塊整個不顯示，不放佔位文字。

## 使用者新增的公司

投稿、進度回報與工作體驗都可以填清單上沒有的公司。

- 三張表單找公司時，同時查財政部稅籍登記（`registered_companies`，約 72 萬家），列出站上還沒有的公司，最多 5 家；只比對名稱開頭，「台灣」與「美商」這類字頭可省略。登記裡沒有的（事務所、診所等）仍可自己輸入名稱。
- 名稱與登記的正式名稱相同時，帶入統編、產業與資本額；同名超過一家時不帶。
- 統編、名稱、簡稱或股票代號與既有公司相同就沿用，否則新增為 PENDING。PENDING 公司不出現在搜尋、列表與公司頁，只有新增的人在自己的紀錄裡看得到。
- 投稿通過，或回報計入統計（INCLUDE）時轉為 ACTIVE。審核員在計入前看得到「新公司」標示。沒有同意計入的進度紀錄不送審，公司就一直是 PENDING。
- 不能用編號選別人新增的 PENDING 公司；自己紀錄裡原本就是那家時可以沿用。
- 最後一筆使用它的投稿或回報刪除後，PENDING 公司一併刪除。

## 公司清冊

`import:registry` 讀 `packages/backend/src/registry/data/company-registry.json`，以統一編號為鍵，全程在一個交易內。檔案由站外的整理工具產生，不要手改。

- 收錄：公開公司（上市、上櫃、興櫃、公開發行）、勞動部身障定額不足額名單上的私人公司、台灣就業通上有職缺且名稱在稅籍登記只對到一家的公司，以及少數人工補列的知名品牌。不是「全台前幾大」的排名，頁面不可這樣稱呼。
- 上市櫃公司的基本資料以 `import:official` 為準，這裡只補規模；上市櫃公司不在資料庫時略過並回報家數。其他公司新增為 ACTIVE；網友新增過的同名公司沿用同一筆。
- 產業：公開公司用交易所產業別。其他公司先看名稱有沒有明講本業（營造、保全、旅行社等），再看稅籍登記的第一個行業代號，明顯不符的逐家更正。公司自行登記的行業常和本業不同，發現錯誤時可以在後台的公司頁改（重新匯入不會蓋掉），或改清冊工具的 `industryFixes`；不要直接改資料庫。
- 離開清冊的公司保留，但清掉規模。統編有誤或重複時整批不匯入。
- 員工規模只顯示級距與依據，不寫確切人數。`FILING`：公司申報的非主管全時員工人數，金控含子公司。`QUOTA`：由名單上的法定進用人數推估，1 人代表 67–199 人，N 人代表 N×100 人以上。
- 名單的原意是「未足額進用」。公司頁只把它當規模的推估依據：來源寫正式名稱，不加評語，也不顯示不足額人數。2026-12-29 起匯入時略過 `QUOTA` 規模，公司頁不顯示；公司照樣收錄。
- `listed=1` 只列上市櫃，用於薪資頁；公司搜尋預設包含全部。
- 只有登記資料的公司頁標 `noindex`，有官方薪資、面試心得或編輯內容才開放索引。sitemap 只列有官方薪資或面試心得的公司。

## 安全

- 限流：全站預設，登入（含第三方）、註冊、忘記密碼、投稿、檢舉更嚴。前端代理以 `x-internal-key` 證明身分後，後端才採信 `x-client-ip`。前端只讀一個 IP 標頭：`X-Forwarded-For` 最後一段，或 `CLIENT_IP_HEADER` 指定的標頭；IPv6 以 /64 計。
- JWT 每次驗證都查使用者與 `tokenVersion`；改密碼即失效。
- 忘記密碼回應不透露帳號是否存在；日誌不記 email、token。
- 只能刪除自己的帳號與投稿。
- 含網友投稿的頁面不使用共用快取，下架後才不會再出現。不要加 `loading.tsx`：在 Next 15.5 會讓搜尋與換頁卡住（見 `packages/web/README.md`）。
- 種子、匯入、設定管理員都只能從命令列執行，沒有 HTTP 端點。審核員由管理員在後台設定。
- 停用的帳號不能登入，JWT 每次驗證也會檢查。
- 非 production 連到非本機資料庫時拒絕啟動，除非設定 `ALLOW_REMOTE_DB=1`。

## 命令列

在 `packages/backend`：`migration:run`、`import:official`（公司主檔、上市櫃薪資、勞動部職類薪資，可重複執行）、`import:registry`（公司清冊，可重複執行，需在 `import:official` 之後）、`import:register -- <稅籍公司.tsv>`（財政部登記的全部公司，檔案由站外的整理工具產生，約 45 MB，不進版本庫）、`seed:roles`（職務分類，可重複執行）、`import:editorial`（編輯內容，可重複執行，需先跑完前三項）、`import:jobs`（職缺，約一分鐘，建議每天一次）、`seed:dev`（本機測試帳號與虛構公司，拒絕非本機資料庫，或已有其他帳號的資料庫）、`user:promote -- <email>`（設為管理員）。

資料來源（政府資料開放授權條款第 1 版，頁面必須標示來源；新增資料集時也要加到 `packages/web/lib/sources.ts`，`/sources` 會跟著列出）：

- 公司主檔：`https://openapi.twse.com.tw/v1/opendata/t187ap03_L`、`https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O`
- 非主管薪資：`https://openapi.twse.com.tw/v1/opendata/t187ap46_L_5`、`https://www.tpex.org.tw/openapi/v1/t187ap46_O_5`（單位仟元；欄位名稱尾端可能有空白；缺值為空字串或 `N/A`，存 null 不存 0，114 年度上市 100 家、上櫃 43 家沒有中位數）
- 開放資料檔漏列的 9 家（2026-12）改取公開資訊觀測站 114 年度彙總表，寫在 `packages/backend/src/official-data/mops-salaries.ts`，隨 `import:official` 匯入，頁面標示觀測站為來源。開放資料檔之後有同一年度的數字，就以開放資料檔為準。每年換新年度時要重新比對漏了哪些公司。
- 公司清冊：財政部「全國營業(稅籍)登記資料集」（資料集 9400）、勞動部未足額進用身心障礙者單位名單、台灣就業通職缺的雇主名稱、證交所與櫃買中心的興櫃與公開發行公司基本資料、公開資訊觀測站的非主管全時員工人數。
- 公司主檔與薪資的匯入規則：以股票代號為鍵；排除存託憑證（名稱以 -DR 結尾，統編為 00000000）；文字欄位的 `&#數字;` 要解碼成中文字。
- 只匯入、顯示非主管的平均與中位數，不用「員工薪資平均數」：中華電信（2412）該欄為 914 仟元，低於非主管中位數 1,646 仟元，原因不明。
- 職類別薪資：勞動部 `https://apiservice.mol.gov.tw/OdService/rest/dataset/{id}`，id 為 6648 與 41685–41700，取 JSON 資源。`-` 與 `---` 表示無資料，略過；只匯入行業大類（代碼尾 9 碼為 0）。
- 縣市年薪中位數：主計總處「工業及服務業全年總薪資統計結果」表 6，存成 `packages/web/lib/maps/city-wages.json`；全國十分位在新聞稿附表 2，存於 `lib/deciles.ts`。每年 11 月底公布後手動更新。沒有金門縣、連江縣。十分位只能說區間，不寫精確百分比。
- 職缺：台灣就業通（資料集 44062）。單次最多 1,000 筆，所以依縣市與職類分批抓。某個縣市與職類達到上限時，再依職務中類分批。略過已截止與 180 天沒更新的職缺。總數或任一縣市（原本 100 筆以上）少於上次一半時，中止並保留原資料；人工確認後可用 `--allow-shrink` 放行。查詢時也套用截止日與 180 天，匯入停擺時舊職缺會自然下架。

職缺頁的規則：

- 頁面要寫明資料範圍，不含民間人力銀行，不可稱為「全台所有職缺」。
- 個人雇主一律顯示「個人雇主」，三個字以內而不是商號結尾的名稱也算個人；職稱裡的電話、信箱與聯絡人姓名在匯入時去掉；不存工作內容。
- 只刊登公開資訊並連回原始頁面，不做推薦、配對或代收履歷；也不加 JobPosting 結構化標記（職缺不是由本站發布）。
- 明顯填錯的薪資（例如時薪 44,000）不顯示數字，請讀者看原始頁面。

行政區界線由 `packages/web/scripts/build-maps.mjs` 從 taiwan-atlas（MIT）產生，頁面要保留標示。

## 這一版不做

外部文章索引、AI 面試練習、履歷與媒合、付費、綜合討論區、私訊、積分、公司總分或「最會不回覆」排行榜、薪資文件驗證、「還在等嗎」提醒信。

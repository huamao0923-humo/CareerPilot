/**
 * 前後端唯一的 API 合約（只有型別，沒有執行期程式碼）。
 * 一律以 `import type { ... } from '@careerpilot/shared'` 使用。
 * 金額單位皆為新台幣元；月份格式為 'YYYY-MM'。
 */

// ── 共用 ────────────────────────────────────────────────

/** 由低到高：MODERATOR 只能審核內容；ADMIN 另外能管理公司與會員；OWNER 另外能任免 ADMIN、看會員寫的投稿與問答 */
export type Role = 'USER' | 'MODERATOR' | 'ADMIN' | 'OWNER';
/** 上市、上櫃、興櫃、公開發行。只有前兩者有政府公開的非主管薪資 */
export type Market = 'TWSE' | 'TPEX' | 'EMERGING' | 'PUBLIC';
export type SubmissionStatus = 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'HIDDEN';
export type InterviewResult = 'OFFER' | 'REJECTED' | 'WAITING' | 'DECLINED';
export type SalaryKind = 'CURRENT' | 'OFFER';
export type OvertimeLevel = 'NONE' | 'SOMETIMES' | 'OFTEN' | 'DAILY';
export type YearsBand = '0-1' | '1-3' | '3-5' | '5-10' | '10+';
export type ReportReason =
  | 'FALSE_INFO'
  | 'PERSONAL_DATA'
  | 'DEFAMATION'
  | 'SPAM'
  | 'OTHER';

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; limit: number; lastPage: number };
}

/** 所有非 2xx 回應。validation 錯誤時 message 為陣列。 */
export interface ApiError {
  statusCode: number;
  message: string | string[];
}

/** 'YYYY-MM'；公司未滿 3 位作者（Email 已驗證）時只到半年，寫成 'YYYY-H1' 或 'YYYY-H2' */
export type Period = string;

/** 達不到門檻時數字與 contributors 都是 null，不透露目前幾人 */
export interface SalaryStats {
  /** 不同作者數 */
  contributors: number | null;
  /** 顯示中位數所需人數，固定為 3 */
  required: number;
  medianTotalAnnual: number | null;
  p25TotalAnnual: number | null;
  p75TotalAnnual: number | null;
  medianGuaranteedAnnual: number | null;
  medianBaseMonthly: number | null;
}

/**
 * 站方用政府資料推估各職務在這家公司的年薪；不是網友投稿，也不是公司公布的數字。
 * 算法見 docs/SPEC.md「薪資推估」。
 */
export interface CompanySalaryEstimate {
  /** 對應的勞動部行業大類 */
  industry: string;
  /** 行業平均全年薪資所屬年度 */
  wageYear: number;
  /** ratio：公司年薪中位數 ÷ 同一大類上市櫃公司的中位數。沒有資料可比時為 null */
  company: { year: number; ratio: number } | null;
  /** 依該行業受僱人數由多到少 */
  rows: Array<{
    /** 對應同一個勞動部職類的職務合併成一列 */
    roles: RoleRef[];
    /** 該職類在該行業的平均全年薪資（政府資料，不是推估） */
    industryAnnual: number;
    /** 推估範圍。公司比同業高出兩倍以上時只給下限；沒有資料可比或低於一半時為 null */
    range: { min: number; max: number | null } | null;
  }>;
}

// ── 公司 ────────────────────────────────────────────────

export interface CompanyRef {
  id: number;
  name: string;
}

/** 政府公開：全公司非主管全時員工，不分職務 */
export interface OfficialSalary {
  /** 西元年 */
  year: number;
  averageAnnual: number | null;
  medianAnnual: number | null;
  /** 中位數較前一年變動百分比，例如 2.05 */
  medianChangePct: number | null;
  /** OPENAPI：證交所或櫃買中心的開放資料檔；MOPS：開放資料檔漏列，取自公開資訊觀測站 */
  source: 'OPENAPI' | 'MOPS';
}

export interface CompanyListItem extends CompanyRef {
  shortName: string | null;
  industry: string | null;
  stockCode: string | null;
  market: Market | null;
  official: OfficialSalary | null;
  interviewCount: number;
  /** q 只比對到部門名稱時，回傳該部門；否則為 null */
  matchedDepartment: string | null;
}

/** 員工人數級距；'1-66' 等於未達身障定額進用義務的規模 */
export type CompanySizeBand = '1-66' | '67-199' | '200-499' | '500-999' | '1000-4999' | '5000+';

export interface CompanySize {
  band: CompanySizeBand;
  /** FILING：公司申報的非主管全時員工人數；QUOTA：依勞動部公布的法定進用人數推估 */
  basis: 'FILING' | 'QUOTA';
  /** 'YYYY'（FILING）或 'YYYY-MM'（QUOTA） */
  asOf: string;
}

export interface CompanyDetail extends Omit<CompanyListItem, 'matchedDepartment'> {
  taxId: string | null;
  capital: number | null;
  /** 沒有人數依據時為 null */
  size: CompanySize | null;
  address: string | null;
  websiteUrl: string | null;
  /** 同產業上市櫃公司中位數的中位數，與公司家數 */
  industryOfficial: { year: number; medianAnnual: number; companies: number } | null;
  salaryStats: SalaryStats;
  /** 只在網友統計未達門檻時提供；公司對應不到單一行業大類時為 null */
  salaryEstimate: CompanySalaryEstimate | null;
  interviewStats: {
    total: number;
    /** 有結果者至少 3 筆才提供，0–100 */
    offerRate: number | null;
    /** 至少 3 筆才提供，1–5 */
    averageDifficulty: number | null;
  };
  /** 以下為編輯整理的內容，只含已核可者；沒有時為 null 或空陣列 */
  departments: CompanyDepartments | null;
  hiringGuides: HiringGuide[];
  guide: CompanyGuide | null;
  notes: CompanyNotes | null;
}

/** GET /companies?q=&industry=&dept=&listed=1&sort=&page=&limit=（limit 上限 50；listed=1 只列上市櫃） */
export type CompanySort = 'median' | 'interviews' | 'capital';

/** GET /companies/search?q=  → CompanySearchItem[]，最多 10 筆 */
export interface CompanySearchItem extends CompanyRef {
  shortName: string | null;
  stockCode: string | null;
  industry: string | null;
  /** 同 CompanyListItem.matchedDepartment */
  matchedDepartment: string | null;
}

/** GET /companies/register?q= → 財政部登記、站上還沒有的公司，最多 5 家 */
export interface RegisteredCompanyItem {
  taxId: string;
  name: string;
  industry: string | null;
}

/** GET /companies/department-categories → 只列出有已核可部門資料的類別，依固定順序 */
export interface DepartmentCategoryItem {
  code: DepartmentCategoryCode;
  name: string;
  companies: number;
}

/** GET /companies/industries?listed=1 → IndustryItem[] */
export interface IndustryItem {
  name: string;
  companies: number;
}

/** GET /companies/:id/salaries → CompanySalaryList */
export interface CompanySalaryList {
  /** 未達門檻時為 null */
  contributors: number | null;
  required: number;
  /** 未達門檻時為空陣列 */
  data: SalaryListItem[];
}

export interface SalaryListItem {
  publicId: string;
  kind: SalaryKind;
  role: RoleRef;
  /** 總年薪區間（元），上限不含；最高級距 max 為 null */
  totalAnnualBand: { min: number; max: number | null };
  yearsBand: YearsBand;
  overtime: OvertimeLevel | null;
  /** 薪資所屬年度 */
  year: number;
  disputed: boolean;
}

// ── 職務 ────────────────────────────────────────────────

export interface RoleRef {
  slug: string;
  name: string;
}

/** GET /roles → RoleItem[] */
export interface RoleItem extends RoleRef {
  category: string;
  aliases: string[];
  interviewCount: number;
  /** 未滿 3 人時為 null */
  salaryContributors: number | null;
  /** 勞動部職類在各行業大類中的最低、最高月經常性薪資 */
  officialMonthlyRange: { year: number; min: number; max: number } | null;
  /** 是否有已核可的面試準備內容 */
  hasPrep: boolean;
}

/** GET /roles/:slug → RoleDetail */
export interface RoleDetail extends RoleItem {
  salaryStats: SalaryStats;
  /** 站方推估：各行業平均全年薪資依受僱人數加權。只在網友統計未達門檻時提供 */
  salaryEstimate: { year: number; annual: number } | null;
  official: {
    /** 對應的勞動部職類名稱 */
    occupation: string;
    /** 月薪的資料年度；全年薪資所得為前一年度 */
    year: number;
    industries: Array<{
      industry: string;
      employees: number | null;
      monthlyRegular: number;
      annual: number | null;
    }>;
  } | null;
  /** 以下為編輯內容，只含已核可者 */
  prep: RolePrep | null;
}

// ── 編輯內容 ────────────────────────────────────────────
// 與政府資料、網友投稿分開呈現。日期格式為 'YYYY-MM-DD'。

export type DepartmentCategoryCode =
  | 'BIZ'
  | 'RND'
  | 'MFG'
  | 'OPS'
  | 'QAS'
  | 'SCM'
  | 'SAL'
  | 'MKT'
  | 'ITD'
  | 'FIN'
  | 'HRA'
  | 'LGR'
  | 'STR'
  | 'ADM';

export interface CompanyDepartments {
  /** HISTORICAL 必須提示可能已改組 */
  status: 'CURRENT' | 'HISTORICAL';
  /** 資料本身的日期；來源未註明時為 null */
  asOf: string | null;
  /** 編輯讀取來源的日期 */
  readAt: string;
  sourceUrl: string;
  note: string | null;
  /** 依固定順序，只列有部門的類別；一個部門可出現在多個類別 */
  groups: Array<{
    /** null 為未歸類的部門，排在最後 */
    category: { code: DepartmentCategoryCode; name: string } | null;
    departments: string[];
    relatedRoles: RoleRef[];
  }>;
}

/** 官方招募流程；不計入面試篇數、難度或錄取率 */
export interface HiringGuide {
  /** 適用對象，例如「一般應徵」 */
  audience: string;
  steps: string[];
  assessments: string[];
  replyTime: string | null;
  summary: string;
  caution: string | null;
  sourceUrl: string;
  sourcePublisher: string;
  /** 'YYYY-MM' 或 'YYYY-MM-DD' */
  sourceDate: string | null;
  /** 超過 180 天時前端顯示「可能過時」 */
  verifiedAt: string;
}

export interface CompanyGuide {
  title: string;
  /** 純文字，段落以空行分隔 */
  body: string;
  /** 不重複的來源網址 */
  sources: string[];
  writtenAt: string;
}

export type CompanyNoteTopic = 'INTERVIEW' | 'SALARY';

/** 依公司官網與政府公開資料整理的重點；不計入投稿篇數與統計 */
export interface CompanyNotes {
  notes: Array<{
    topic: CompanyNoteTopic;
    /** 只適用某類部門時才有值；null 為全公司通用 */
    department: DepartmentCategoryCode | null;
    title: string;
    body: string;
    sources: Array<{ name: string; url: string }>;
  }>;
  writtenAt: string;
}

/** 題目為編輯自擬，畫面必須標示「編輯自擬，非企業考題」 */
export interface RolePrep {
  overview: string;
  interviewFocus: string;
  questions: Array<{ question: string; tests: string }>;
  prep: string[];
  writtenAt: string;
}

// ── 職缺 ────────────────────────────────────────────────

/** OVER_40K：雇主只寫「依學經歷核薪，每月 4 萬元以上」 */
export type JobSalaryType = 'MONTHLY' | 'HOURLY' | 'DAILY' | 'PIECE' | 'OVER_40K';

/** 台灣就業通公開職缺；GET /jobs?city=&district=&category=&q=&page=&limit= → Paginated<JobItem> */
export interface JobItem {
  id: string;
  title: string;
  /** 個人雇主只顯示「個人雇主」 */
  employer: string;
  partTime: boolean;
  category: string;
  city: string;
  district: string | null;
  salaryType: JobSalaryType;
  salaryMin: number | null;
  salaryMax: number | null;
  experience: string;
  education: string;
  /** 台灣就業通原始頁面 */
  url: string;
  /** 'YYYY-MM-DD' */
  updatedOn: string;
  /** null 為額滿為止 */
  closesOn: string | null;
}

/** GET /jobs/map?city=&category=&q=；沒有 city 時依縣市統計，有 city 時依鄉鎮市區統計 */
export interface JobMap {
  /** ISO 時間；尚未匯入時為 null */
  importedAt: string | null;
  total: number;
  /** 來源只寫到縣市的筆數（指定 city 時才會大於 0） */
  unspecified: number;
  /** 只列出有職缺的行政區，依筆數由多到少 */
  areas: Array<{ name: string; jobs: number }>;
  /** 所有職類；目前條件下沒有職缺的也列出，jobs 為 0 */
  categories: Array<{ code: string; name: string; jobs: number }>;
}

// ── 面試 ────────────────────────────────────────────────

/** GET /interviews?q=&companyId=&role=&result=&page=&limit= → Paginated<InterviewListItem> */
export interface InterviewListItem {
  publicId: string;
  company: CompanyRef;
  role: RoleRef;
  /** 這家公司公開的面試心得未滿 3 位作者（Email 已驗證）時為 null */
  jobTitle: string | null;
  /** 同 jobTitle；作者沒填時也是 null */
  city: string | null;
  interviewPeriod: Period;
  result: InterviewResult;
  difficulty: number;
  /** 前 60 字 */
  preview: string;
  questionCount: number;
  disputed: boolean;
  publishedPeriod: Period;
}

/** GET /interviews/:publicId */
export interface InterviewDetail extends InterviewListItem {
  locked: boolean;
  rounds: number | null;
  /** locked 時為 null */
  process: string | null;
  questions: string[] | null;
  advice: string | null;
}

// ── 進度回報 ────────────────────────────────────────────
// 單筆只有本人看得到；公開的只有統計。

/** APPLIED 投履歷；TEST 測驗或作業；LATER_INTERVIEW 第二次以後的面試 */
export type ProgressStage = 'APPLIED' | 'TEST' | 'FIRST_INTERVIEW' | 'LATER_INTERVIEW';
/** ADVANCED 進下一關；NO_REPLY 超過 30 天沒消息；WITHDRAWN 自己退出 */
export type ProgressOutcome =
  | 'WAITING'
  | 'ADVANCED'
  | 'OFFER'
  | 'REJECTED'
  | 'NO_REPLY'
  | 'WITHDRAWN';
/** 依序為 7 天內、8–14 天、15–30 天、超過 30 天（統計時含 NO_REPLY） */
export type WaitBand = 'D7' | 'D14' | 'D30' | 'OVER_30';
/** 公司在哪一關才說薪資 */
export type SalaryTiming =
  | 'JOB_POST'
  | 'BEFORE_INTERVIEW'
  | 'DURING_INTERVIEW'
  | 'WITH_OFFER'
  | 'NOT_YET';

/**
 * POST /me/progress、PUT /me/progress/:id（需登入）→ MyProgress
 * 一筆是「一家公司、一個職務、一關」。進下一關時另開一筆。
 */
export interface SaveProgress {
  /** 與 newCompanyName 擇一；清單上的公司，或這筆紀錄原本的公司 */
  companyId?: number;
  /** 清單上沒有的公司；計入統計後才會公開 */
  newCompanyName?: string;
  roleSlug: string;
  stage: ProgressStage;
  outcome: ProgressOutcome;
  /** WAITING 必填，其他不可填：投履歷或面試那天，'YYYY-MM-DD' */
  waitingSince?: string;
  /** WAITING 不可填（由 waitingSince 決定），其他必填：這一關的月份 'YYYY-MM' */
  month?: string;
  /** ADVANCED、OFFER、REJECTED 必填，其他不可填 */
  waitBand?: WaitBand;
  salaryTiming?: SalaryTiming;
  /** 本人同意匿名計入統計；畫面預設不勾 */
  shareInStats: boolean;
}

/**
 * PRIVATE 沒有同意計入；UNVERIFIED 同意了但 Email 還沒驗證；
 * PENDING 等審核員排除可疑資料；INCLUDED 已計入；EXCLUDED 審核員不計入
 */
export type ProgressStatsStatus = 'PRIVATE' | 'UNVERIFIED' | 'PENDING' | 'INCLUDED' | 'EXCLUDED';

/** GET /me/progress → MyProgress[]，最近更新的在前；DELETE /me/progress/:id → 204 */
export interface MyProgress {
  id: number;
  company: CompanyRef;
  /** 使用者新增、審核員還沒看過的公司，沒有公開的公司頁 */
  isNewCompany: boolean;
  role: RoleRef;
  stage: ProgressStage;
  outcome: ProgressOutcome;
  month: string;
  /** 只有 WAITING 才有；有結果後就清除 */
  waitingSince: string | null;
  waitBand: WaitBand | null;
  salaryTiming: SalaryTiming | null;
  shareInStats: boolean;
  statsStatus: ProgressStatsStatus;
}

/** 人數只給級距；未達門檻時整份為 null，不透露目前幾人 */
export type SampleBand = '3-4' | '5-9' | '10-19' | '20+';

/** APPLICATION 投履歷後；INTERVIEW 測驗或面試後 */
export type ProgressPhase = 'APPLICATION' | 'INTERVIEW';

/** 每人只取最近一筆已有結果的回報；WAITING 與 WITHDRAWN 不計入 */
export interface ProgressStats {
  phase: ProgressPhase;
  /** 已有結果的人數級距（不含 WAITING、WITHDRAWN） */
  sample: SampleBand;
  /** 等待時間中位數落在哪個級距 */
  typicalWait: WaitBand;
  /** 以下需要滿 5 人，百分比約到 10 */
  waitShares: Array<{ band: WaitBand; percent: number }> | null;
  outcomeShares: Array<{
    outcome: 'ADVANCED' | 'OFFER' | 'REJECTED' | 'NO_REPLY';
    percent: number;
  }> | null;
}

/** GET /companies/:id/progress → CompanyProgress；沒有達到門檻的項目直接不出現 */
export interface CompanyProgress {
  /** 公司滿 3 人；最多兩筆（投履歷後、面試後） */
  company: ProgressStats[];
  /** 公司加職務滿 5 人，只算面試後；會讓剩下的 1 到 4 人被推算出來時為空 */
  roles: Array<{ role: RoleRef; stats: ProgressStats }>;
  /** 同產業滿 5 人（含這家公司），推算得出其他公司的 1 到 4 人時該階段不出現；公司沒有產業別時為 null */
  industry: { name: string; stats: ProgressStats[] } | null;
  /** 公司滿 5 人回答；公司在哪一關才說薪資，NOT_YET 不計入 */
  salaryTiming: {
    sample: SampleBand;
    shares: Array<{ timing: Exclude<SalaryTiming, 'NOT_YET'>; percent: number }>;
  } | null;
}

// ── 工作體驗 ────────────────────────────────────────────
// 在職或離職 3 年內的人點選回報，一人一家公司一筆。單筆只有本人看得到；公開的只有各題統計，不合成總分。

/** CURRENT 在職；FORMER 離職 3 年內 */
export type WorkplaceEmployment = 'CURRENT' | 'FORMER';
/** YES 對員工最有利，NO 最不利；各題的選項文字在前端 lib/workplace.ts */
export type WorkplaceAnswer = 'YES' | 'PARTLY' | 'NO';
/** 依序為企業文化三題、職涯發展三題、教育訓練四題 */
export type WorkplaceQuestion =
  /** 下班後不用回工作訊息 */
  | 'afterHours'
  /** 請假不會被刁難 */
  | 'leave'
  /** 提意見有人聽 */
  | 'voice'
  /** 多久調薪或升遷一次 */
  | 'raise'
  /** 升遷標準有沒有公開 */
  | 'criteria'
  /** 能不能內部轉調 */
  | 'transfer'
  /** 新人有沒有人帶 */
  | 'mentor'
  /** 一年的訓練時數 */
  | 'hours'
  /** 外部課程公司出不出錢 */
  | 'funding'
  /** 受訓要不要簽服務年限 */
  | 'bond';

/** PUT /me/workplace/:companyId（需登入）→ MyWorkplace；沒填過就新增，填過就覆蓋。至少回答一題，不清楚的不送 */
export interface SaveWorkplace extends Partial<Record<WorkplaceQuestion, WorkplaceAnswer>> {
  employment: WorkplaceEmployment;
}

/** POST /me/workplace（需登入）→ MyWorkplace；清單上沒有的公司。計入統計後公司才會公開 */
export interface CreateWorkplace extends SaveWorkplace {
  newCompanyName: string;
}

/** GET /me/workplace → MyWorkplace[]，最近更新的在前；DELETE /me/workplace/:companyId → 204 */
export interface MyWorkplace {
  company: CompanyRef;
  /** 同 MyProgress.isNewCompany */
  isNewCompany: boolean;
  employment: WorkplaceEmployment;
  answers: Record<WorkplaceQuestion, WorkplaceAnswer | null>;
  /** 送出就是同意計入統計，所以沒有 PRIVATE */
  statsStatus: Exclude<ProgressStatsStatus, 'PRIVATE'>;
}

/** GET /companies/:id/workplace → CompanyWorkplace；沒有達到門檻的題目直接不出現 */
export interface CompanyWorkplace {
  questions: Array<{
    question: WorkplaceQuestion;
    /** 回答這一題的人數級距，至少 3 人 */
    sample: SampleBand;
    /** 中位數；偶數取較有利者 */
    typical: WorkplaceAnswer;
    /** 滿 5 人才有，百分比約到 10 */
    shares: Array<{ answer: WorkplaceAnswer; percent: number }> | null;
  }>;
}

// ── 職務問答 ────────────────────────────────────────────

/** GET /roles/:slug/qa?page=&limit= → RoleQa；只含已核可者，沒有任何作者資訊 */
export interface RoleQa {
  /** 編輯練習題的網友回答；只列出目前仍公開且有回答的題目 */
  practice: Array<{ question: string; answers: QaAnswer[] }>;
  /** 網友提問，新的在前 */
  questions: Paginated<QaQuestion>;
  /** false 時今天不再收提問（回答不受影響） */
  acceptingQuestions: boolean;
}
export interface QaQuestion {
  publicId: string;
  body: string;
  publishedMonth: string;
  answers: QaAnswer[];
}
export interface QaAnswer {
  publicId: string;
  body: string;
  /** 回答者自己填的，未查證 */
  workedInRole: boolean;
  yearsBand: YearsBand | null;
  publishedMonth: string;
}

/** POST /roles/:slug/questions（需登入）→ MyQaPost；停收時回 409 */
export interface CreateQuestion {
  /** 5–100 字，單行 */
  body: string;
}
/** POST /roles/:slug/answers（需登入）→ MyQaPost；兩種題目擇一 */
export interface CreateAnswer {
  /** 網友提問的 publicId */
  questionId?: string;
  /** 編輯練習題的完整題目文字 */
  practiceQuestion?: string;
  /** 10–300 字 */
  body: string;
  workedInRole: boolean;
  /** workedInRole 為 true 時才能填 */
  yearsBand?: YearsBand;
}

export type QaKind = 'QUESTION' | 'ANSWER';

/** GET /me/qa → MyQaPost[]，新的在前；DELETE /me/qa/:id → 204（刪提問會連同底下的回答一起刪除） */
export interface MyQaPost {
  id: number;
  kind: QaKind;
  role: RoleRef;
  body: string;
  /** 回答的題目；提問時為 null */
  question: string | null;
  workedInRole: boolean;
  yearsBand: YearsBand | null;
  status: SubmissionStatus;
  moderationNote: string | null;
  createdAt: string;
  /** 只有提問才有：底下別人已公開的回答數，刪除前提醒用 */
  answersByOthers: number;
}

// ── 投稿 ────────────────────────────────────────────────

/**
 * POST /submissions（需登入）→ MySubmission
 * companyId 與 newCompanyName 擇一；interview 與 salary 至少一段。
 */
export interface CreateSubmission {
  companyId?: number;
  newCompanyName?: string;
  roleSlug: string;
  jobTitle: string;
  city?: string;
  interview?: {
    interviewMonth: string;
    result: InterviewResult;
    difficulty: number;
    rounds?: number;
    /** 50–5000 字 */
    process: string;
    /** 最多 10 題，每題 2–300 字 */
    questions?: string[];
    /** 最多 1000 字 */
    advice?: string;
  };
  salary?: {
    kind: SalaryKind;
    year: number;
    baseMonthly: number;
    guaranteedBonusMonths: number;
    holidayBonusAnnual: number;
    variableBonusAnnual: number;
    stockAnnual: number;
    yearsExperience: number;
    overtime?: OvertimeLevel;
  };
}

/** GET /me/submissions → MySubmission[]；DELETE /me/submissions/:id → 204 */
export interface MySubmission {
  id: number;
  company: CompanyRef;
  role: RoleRef;
  jobTitle: string;
  status: SubmissionStatus;
  disputed: boolean;
  hasInterview: boolean;
  hasSalary: boolean;
  /** 審核員請作者確認內容、且作者尚未確認 */
  needsConfirmation: boolean;
  /** 退回或下架原因 */
  moderationNote: string | null;
  createdAt: string;
  /** 供作者確認內容用 */
  interview: CreateSubmission['interview'] | null;
  salary: (CreateSubmission['salary'] & {
    guaranteedAnnual: number;
    totalAnnual: number;
  }) | null;
}
// POST /me/submissions/:id/confirm → MySubmission

// ── 帳號 ────────────────────────────────────────────────

/** POST /auth/signup → AuthResult */
export interface SignupInput {
  email: string;
  /** 8–72 bytes */
  password: string;
  /** 2–20 字 */
  nickname: string;
}
/** POST /auth/login → AuthResult */
export interface LoginInput {
  email: string;
  password: string;
}
export interface AuthResult {
  accessToken: string;
  user: Me;
}
/** GET /me；PATCH /me { nickname }；DELETE /me { password? } → 204，沒有密碼的帳號才可省略 */
export interface Me {
  id: number;
  email: string;
  nickname: string;
  role: Role;
  /** ISO 時間；null 表示未解鎖 */
  accessUntil: string | null;
  emailVerified: boolean;
}
// POST /auth/verify-email { token } → { message }；需登入該帳號，連結 24 小時內有效，只能用一次
// POST /me/verify-email → { sent: boolean }；重寄驗證信，沒有設定寄信服務時為 false
// POST /auth/forgot-password { email } → { message }
// POST /auth/reset-password { token, password } → { message }

/** 個人資料：只有本人看得到，不出現在投稿、公開頁面或後台，也不計入統計 */
/** 在職、在職但想換工作、待業求職中、學生 */
export type JobStatus = 'EMPLOYED' | 'OPEN' | 'SEEKING' | 'STUDENT';
/** PUT /me/profile → MyProfile；整筆覆蓋，沒有傳的選填欄位會清空 */
export interface SaveProfile {
  /** 2–20 字 */
  nickname: string;
  jobStatus?: JobStatus | null;
  roleSlug?: string | null;
  /** 0–60 的整數 */
  yearsExperience?: number | null;
  /** 最多 20 字 */
  city?: string | null;
}
/** POST /me/experiences、PUT /me/experiences/:id → MyExperience；DELETE /me/experiences/:id → 204。最多 30 筆 */
export interface SaveExperience {
  /** 2–200 字；只存名稱，不對應公司清單 */
  companyName: string;
  /** 1–50 字 */
  jobTitle: string;
  /** 'YYYY-MM'，不可晚於這個月 */
  startMonth: string;
  /** null 表示還在職 */
  endMonth: string | null;
  /** 最多 1000 字 */
  description?: string | null;
}
export interface MyExperience extends Required<SaveExperience> {
  id: number;
}
/** GET /me/profile → MyProfile */
export interface MyProfile {
  nickname: string;
  jobStatus: JobStatus | null;
  role: RoleRef | null;
  yearsExperience: number | null;
  city: string | null;
  /** 在職的在前，其餘依離職時間由近到遠 */
  experiences: MyExperience[];
}

/** 第三方登入 */
export type LoginProvider = 'google' | 'line';
// GET /auth/oauth → { providers: LoginProvider[] }；只列已設定金鑰的
/** POST /auth/oauth/:provider/start。url 以外的三項只能放在 httpOnly cookie */
export interface OAuthStart {
  url: string;
  state: string;
  nonce: string;
  codeVerifier: string;
}
/** POST /auth/oauth/:provider/callback → OAuthResult；state 由前端比對過才能送出 */
export interface OAuthCallbackInput {
  code: string;
  nonce: string;
  codeVerifier: string;
}
/** NEEDS_EMAIL：第一次登入，但對方沒有提供可用的 Email。ticket 15 分鐘內有效 */
export type OAuthResult =
  | ({ status: 'SIGNED_IN' } & AuthResult)
  | { status: 'NEEDS_EMAIL'; ticket: string };
/** POST /auth/oauth/complete → AuthResult */
export interface OAuthCompleteInput {
  ticket: string;
  email: string;
}
/** GET /me/login-methods；POST /me/login-methods/:provider（OAuthCallbackInput）；DELETE /me/login-methods/:provider */
export interface LoginMethods {
  password: boolean;
  /** 已連結的 */
  linked: LoginProvider[];
}

// ── 檢舉 ────────────────────────────────────────────────

export type ReportTarget = 'INTERVIEW' | 'SALARY' | QaKind;

/** POST /reports（可免登入）→ { received: true } */
export interface CreateReport {
  targetType: ReportTarget;
  publicId: string;
  reason: ReportReason;
  /** 10–2000 字 */
  detail: string;
  contactEmail?: string;
}

// ── 審核（需 MODERATOR）──────────────────────────────────

/** GET /admin/submissions?status=&page=&limit= → Paginated<AdminSubmission> */
export interface AdminSubmission extends MySubmission {
  isNewCompany: boolean;
  city: string | null;
  authorConfirmedAt: string | null;
  openReports: number;
  /** 同一作者的投稿總數，供判斷灌水；不提供 email */
  authorSubmissionCount: number;
  authorSuspended: boolean;
}

/** POST /admin/submissions/:id/actions → AdminSubmission */
export interface ModerationAction {
  action:
    | 'APPROVE'
    | 'REJECT'
    | 'HIDE'
    | 'RESTORE'
    | 'MARK_DISPUTED'
    | 'CLEAR_DISPUTED'
    | 'REQUEST_CONFIRMATION';
  /** REJECT、HIDE、MARK_DISPUTED、REQUEST_CONFIRMATION 必填，最多 500 字 */
  note?: string;
}

/** GET /admin/reports?status=OPEN|RESOLVED&page= → Paginated<AdminReport> */
export interface AdminReport {
  id: number;
  targetType: ReportTarget;
  reason: ReportReason;
  detail: string;
  contactEmail: string | null;
  status: 'OPEN' | 'RESOLVED';
  resolution: string | null;
  createdAt: string;
  /** targetType 為 INTERVIEW、SALARY 時 */
  submission: AdminSubmission | null;
  /** targetType 為 QUESTION、ANSWER 時 */
  qaPost: AdminQaPost | null;
}
// POST /admin/reports/:id/resolve { resolution } → AdminReport

/** GET /admin/qa?status=&kind=&page=&limit= → Paginated<AdminQaPost>；待審的先到先審 */
export interface AdminQaPost extends Omit<MyQaPost, 'answersByOthers'> {
  openReports: number;
  /** 同一作者送過的問答總數；不提供 email 或暱稱 */
  authorPostCount: number;
  authorSuspended: boolean;
}
/** POST /admin/qa/:id/actions → AdminQaPost；狀態不允許時回 409 */
export interface QaAction {
  action: 'APPROVE' | 'REJECT' | 'HIDE' | 'RESTORE';
  /** REJECT、HIDE 必填，最多 500 字 */
  note?: string;
}

/**
 * GET /admin/progress?status=PENDING|INCLUDED|EXCLUDED&page=&limit= → Paginated<AdminProgress>
 * 只含本人同意計入、且 Email 已驗證的回報；其他的審核員看不到。
 */
export interface AdminProgress {
  id: number;
  /** 內容每改一次加一；動作要帶回，避免計入沒看過的內容 */
  version: number;
  company: CompanyRef;
  /** 計入後，這個公司名稱會公開 */
  isNewCompany: boolean;
  role: RoleRef;
  stage: ProgressStage;
  outcome: ProgressOutcome;
  month: string;
  waitBand: WaitBand | null;
  salaryTiming: SalaryTiming | null;
  /** 供判斷灌水；不提供 email、暱稱或使用者編號 */
  author: {
    /** 帳號建立月份 */
    joinedMonth: string;
    /** 同意計入的回報總數 */
    reports: number;
    /** 其中幾筆是同一家公司 */
    reportsForCompany: number;
  };
}
/** POST /admin/progress/actions → ProgressReviewResult；可一次處理整頁看過的回報 */
export interface ProgressReview {
  action: 'INCLUDE' | 'EXCLUDE';
  /** 1–100 筆 */
  items: Array<{ id: number; version: number }>;
}
/** skipped：審核期間內容改過、被刪除或取消同意，沒有處理 */
export interface ProgressReviewResult {
  updated: number;
  skipped: number;
}

/**
 * GET /admin/workplace?status=PENDING|INCLUDED|EXCLUDED&page=&limit= → Paginated<AdminWorkplace>；只含 Email 已驗證者。
 * POST /admin/workplace/actions：與進度回報相同，ProgressReview → ProgressReviewResult
 */
export interface AdminWorkplace {
  id: number;
  version: number;
  company: CompanyRef;
  /** 計入後，這個公司名稱會公開 */
  isNewCompany: boolean;
  employment: WorkplaceEmployment;
  answers: Record<WorkplaceQuestion, WorkplaceAnswer | null>;
  /** 這家公司最近 30 天新增幾筆（Email 已驗證者），供判斷公司自己灌水 */
  recentForCompany: number;
  /** 不提供 email、暱稱或使用者編號 */
  author: {
    joinedMonth: string;
    /** 這位作者總共回報幾家公司 */
    reports: number;
  };
}

/** WITHDRAWN 不會因重新匯入而恢復，只能由審核員再次核可 */
export type EditorialStatus = 'PENDING' | 'PUBLISHED' | 'WITHDRAWN';

/** payload 為匯入檔中該筆的內容（departments 為整家公司一筆） */
export type EditorialContent =
  | {
      kind: 'DEPARTMENTS';
      payload: Omit<CompanyDepartments, 'groups'> & {
        departments: Array<{
          name: string;
          categories: DepartmentCategoryCode[];
          /** 編輯還沒決定歸類，審核時要特別看 */
          needsReview: boolean;
        }>;
      };
    }
  | { kind: 'HIRING_GUIDE'; payload: HiringGuide }
  | {
      kind: 'COMPANY_GUIDE';
      payload: Omit<CompanyGuide, 'sources'> & {
        /** 內文用到的事實與出處，供審核員逐條核對；不公開 */
        factsUsed: Array<{ fact: string; sourceUrl: string }>;
      };
    }
  | {
      kind: 'COMPANY_NOTES';
      payload: Omit<CompanyNotes, 'notes'> & {
        /** evidence 為佐證文字，供審核員核對；不公開 */
        notes: Array<CompanyNotes['notes'][number] & { evidence: string }>;
      };
    }
  | { kind: 'ROLE_PREP'; payload: RolePrep };

/** GET /admin/editorial?status=&kind=&page=&limit= → Paginated<AdminEditorialItem> */
export type AdminEditorialItem = EditorialContent & {
  id: number;
  status: EditorialStatus;
  company: CompanyRef | null;
  roles: RoleRef[];
  /** 內容版本；核可時帶回，避免核可到沒看過的版本 */
  contentHash: string;
  /** 最近一次核可或下架的時間與審核員暱稱 */
  reviewedAt: string | null;
  reviewedBy: string | null;
  note: string | null;
};

/** POST /admin/editorial/:id/actions → AdminEditorialItem；contentHash 或 status 不符回 409 */
export interface EditorialAction {
  action: 'APPROVE' | 'WITHDRAW';
  contentHash: string;
  /** 審核員畫面上看到的狀態；避免用下架前的舊畫面讓內容重新公開 */
  status: EditorialStatus;
  /** WITHDRAW 必填，最多 500 字 */
  note?: string;
}

// ── 後台管理 ────────────────────────────────────────────

/** GET /admin/overview → AdminOverview（MODERATOR 也能看） */
export interface AdminOverview {
  /** 各項待處理的筆數；companies 只算看得到的待審公司 */
  pending: Record<AdminQueue, number>;
  companies: number;
  members: { total: number; newThisWeek: number; suspended: number };
}
export type AdminQueue =
  | 'submissions'
  | 'reports'
  | 'editorial'
  | 'qa'
  | 'progress'
  | 'workplace'
  | 'companies';

// 以下都需要 ADMIN 或 OWNER

/**
 * GET /admin/companies?q=&status=ACTIVE|PENDING&page= → Paginated<AdminCompany>
 * 只出現在未同意計入的應徵紀錄裡的待審公司不列出，審核員不該知道有人在應徵那家。
 */
export interface AdminCompany {
  id: number;
  name: string;
  shortName: string | null;
  taxId: string | null;
  stockCode: string | null;
  market: Market | null;
  industry: string | null;
  websiteUrl: string | null;
  status: 'ACTIVE' | 'PENDING';
  /** 在後台改過的欄位，重新匯入時不會被覆蓋 */
  editedFields: CompanyEditableField[];
}
export type CompanyEditableField = 'name' | 'shortName' | 'industry' | 'websiteUrl';

/** PATCH /admin/companies/:id → AdminCompany。空字串代表清空；name 只有沒有統一編號的公司能改 */
export interface EditCompany {
  name?: string;
  shortName?: string;
  industry?: string;
  websiteUrl?: string;
}
// POST /admin/companies/:id/activate → AdminCompany；公開待審公司
// POST /admin/companies/:id/merge { targetId } → AdminCompany（併入後的公司）；只能把待審公司併入已公開的公司

/**
 * GET /admin/members?q=&filter=STAFF|SUSPENDED&page= → Paginated<AdminMember>
 * 只有數量，不提供哪些內容是誰寫的；只有 OWNER 能用下面三個端點查看。
 * GET /admin/members/:id → AdminMember
 * GET /admin/members/:id/submissions?page= → Paginated<AdminSubmission>
 * GET /admin/members/:id/qa?page= → Paginated<AdminQaPost>
 * 應徵紀錄、工作體驗與個人資料承諾不給站方看是誰的，所以沒有對應的端點。
 */
export interface AdminMember {
  id: number;
  email: string;
  nickname: string;
  role: Role;
  emailVerified: boolean;
  createdAt: string;
  suspendedAt: string | null;
  /** 含已刪除的 */
  submissionCount: number;
  qaPostCount: number;
}

/** POST /admin/members/:id/actions → AdminMember。不能對自己或 OWNER 執行；審核員與管理員要先取消身分才能停用 */
export interface MemberAction {
  action:
    | 'SUSPEND'
    | 'UNSUSPEND'
    | 'GRANT_MODERATOR'
    | 'REVOKE_MODERATOR'
    // 以下只有 OWNER 能執行
    | 'GRANT_ADMIN'
    | 'REVOKE_ADMIN';
  /** SUSPEND 必填，最多 500 字 */
  note?: string;
}

/** POST /admin/authors/actions → { suspended: boolean }；以內容指定作者，畫面上不會顯示是哪個帳號 */
export interface AuthorAction {
  action: 'SUSPEND' | 'UNSUSPEND';
  targetType: 'SUBMISSION' | 'QA';
  /** AdminSubmission.id 或 AdminQaPost.id */
  id: number;
  /** SUSPEND 必填，最多 500 字 */
  note?: string;
}

/** 只出現在操作紀錄的公司動作 */
export type CompanyAction = 'EDIT_COMPANY' | 'ACTIVATE_COMPANY' | 'MERGE_COMPANY';

export type AdminLogTarget =
  | 'SUBMISSION'
  | 'EDITORIAL'
  | 'QA'
  | 'PROGRESS'
  | 'WORKPLACE'
  | 'COMPANY'
  | 'MEMBER';

/** GET /admin/logs?target=&page= → Paginated<AdminLog>；新的在前 */
export interface AdminLog {
  id: number;
  createdAt: string;
  /** 操作者暱稱；帳號已刪除時為 null */
  moderator: string | null;
  action:
    | ModerationAction['action']
    | EditorialAction['action']
    | ProgressReview['action']
    | MemberAction['action']
    | CompanyAction
    | 'RESOLVE_REPORT';
  /** 對象已刪除時為 null */
  target: { type: AdminLogTarget; id: number; label: string } | null;
  note: string | null;
}

// ── 其他 ────────────────────────────────────────────────

/** GET /stats/overview：首頁用，全部為即時真實數字 */
export interface Overview {
  companies: number;
  companiesWithOfficialSalary: number;
  officialSalaryYear: number | null;
  roles: number;
  publishedInterviews: number;
  /** 全站未滿 3 人時為 null，否則能反推公司與職務的人數 */
  salaryContributors: number | null;
  /** 免費開放到什麼時候（ISO 時間）；沒有開放時為 null，全文依投稿解鎖 */
  openAccessUntil: string | null;
}
// GET /health → { status: 'ok' }

import type { CreateSubmission, InterviewResult, OvertimeLevel, SalaryKind } from '@careerpilot/shared';
import type { CompanyChoice } from '@/components/company/CompanyPicker';
import type { Hall } from '@/lib/halls';

/** 表單上的原始輸入；數字維持字串，才能保留使用者打到一半的內容。 */
export interface Draft {
  company: CompanyChoice | null;
  roleSlug: string | null;
  jobTitle: string;
  city: string;
  /** 有展開的段落才會送出 */
  open: Record<Hall, boolean>;
  interview: {
    year: string;
    month: string;
    result: InterviewResult | '';
    difficulty: string;
    rounds: string;
    process: string;
    questions: string[];
    advice: string;
  };
  salary: {
    kind: SalaryKind | '';
    year: string;
    baseMonthly: string;
    guaranteedBonusMonths: string;
    holidayBonusAnnual: string;
    variableBonusAnnual: string;
    stockAnnual: string;
    yearsExperience: string;
    overtime: OvertimeLevel | '';
  };
}

export function emptyDraft(): Draft {
  return {
    company: null,
    roleSlug: null,
    jobTitle: '',
    city: '',
    open: { interview: false, salary: false },
    interview: {
      year: '',
      month: '',
      result: '',
      difficulty: '',
      rounds: '',
      process: '',
      questions: [''],
      advice: '',
    },
    salary: {
      kind: '',
      year: '',
      baseMonthly: '',
      guaranteedBonusMonths: '',
      holidayBonusAnnual: '',
      variableBonusAnnual: '',
      stockAnnual: '',
      yearsExperience: '',
      overtime: '',
    },
  };
}

/** 草稿原本填的公司與職務被網址換掉時的舊值；沒有換掉就是 null */
export type Replaced = Pick<Draft, 'company' | 'roleSlug'>;

/** 套用網址帶來的公司與職務，其餘內容不動。和草稿不同時以網址為準，才不會投到別家公司。 */
export function applyLink(draft: Draft, company?: CompanyChoice, roleSlug?: string): Replaced {
  const replaced: Replaced = { company: null, roleSlug: null };
  if (company && draft.company?.id !== company.id) {
    replaced.company = draft.company;
    draft.company = company;
  }
  if (roleSlug && draft.roleSlug !== roleSlug) {
    replaced.roleSlug = draft.roleSlug;
    draft.roleSlug = roleSlug;
  }
  return replaced;
}

export const PROCESS_MIN = 50;
export const PROCESS_MAX = 5000;
export const ADVICE_MAX = 1000;
export const MAX_QUESTIONS = 10;

/** 去掉首尾空白後的字數；用字元而非 UTF-16 長度計算，與資料庫一致。 */
export function countChars(text: string): number {
  return [...text.trim()].length;
}

/** 接受千分位與全形數字；不是數字（含空白）時為 NaN。 */
export function parseNumber(text: string): number {
  const plain = text.normalize('NFKC').replace(/[,\s]/g, '');
  return /^\d+(\.\d+)?$/.test(plain) ? Number(plain) : NaN;
}

/** 鍵為欄位的 id */
export type Errors = Record<string, string>;

/** 檢查整份表單並組成 API 格式；errors 不是空的時候 input 不可送出。 */
export function checkDraft(draft: Draft, now: Date): { errors: Errors; input: CreateSubmission } {
  const errors: Errors = {};

  const ensure = (id: string, ok: unknown, message: string) => {
    if (!ok) errors[id] = message;
  };
  const checkLength = (id: string, text: string, min: number, max: number) => {
    const length = countChars(text);
    if (length < min) errors[id] = length === 0 ? '請填寫' : `至少 ${min} 個字，目前 ${length} 個字`;
    else if (length > max) errors[id] = `最多 ${max} 個字，目前 ${length} 個字`;
    return text.trim();
  };
  const checkNumber = (
    id: string,
    text: string,
    { min, max, decimals = 0, empty }: { min: number; max: number; decimals?: 0 | 1; empty: string },
  ) => {
    const value = parseNumber(text);
    const scaled = value * 10 ** decimals;
    if (!text.trim()) errors[id] = empty;
    else if (Number.isNaN(value)) errors[id] = '只能填數字，例如 45000';
    // 0.1 的倍數乘 10 後可能有極小誤差
    else if (Math.abs(scaled - Math.round(scaled)) > 1e-9)
      errors[id] = decimals ? '最多一位小數' : '請填整數';
    else if (value < min || value > max)
      errors[id] = `請填 ${min.toLocaleString('zh-TW')} 到 ${max.toLocaleString('zh-TW')} 之間的數字`;
    return value;
  };

  ensure('company', draft.company, '請從清單選擇公司；找不到時，選清單裡的「新增」');
  if (draft.company?.id === null) checkLength('company', draft.company.name, 2, 200);
  ensure('role', draft.roleSlug, '請從清單選擇最接近的職務');
  ensure('open', draft.open.interview || draft.open.salary, '請至少填寫面試或薪資其中一段');

  const input: CreateSubmission = {
    ...(draft.company?.id ? { companyId: draft.company.id } : { newCompanyName: draft.company?.name }),
    roleSlug: draft.roleSlug ?? '',
    jobTitle: checkLength('jobTitle', draft.jobTitle, 1, 50),
    city: draft.city.trim() ? checkLength('city', draft.city, 1, 20) : undefined,
  };

  if (draft.open.interview) {
    const { year, month, result, difficulty, rounds, process, questions, advice } = draft.interview;
    const interviewMonth = `${year}-${month.padStart(2, '0')}`;
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    ensure('interviewMonth', year && month, '請選擇面試的年份與月份');
    if (year && month) ensure('interviewMonth', interviewMonth <= thisMonth, '面試時間不能晚於這個月');
    ensure('result', result, '請選擇面試結果');
    ensure('difficulty', difficulty, '請選擇難度');
    questions.forEach((question, index) => {
      if (question.trim()) checkLength(`question-${index}`, question, 2, 300);
    });

    const filledQuestions = questions.map((question) => question.trim()).filter(Boolean);
    input.interview = {
      interviewMonth,
      result: result as InterviewResult,
      difficulty: Number(difficulty),
      rounds: rounds.trim() ? checkNumber('rounds', rounds, { min: 1, max: 20, empty: '' }) : undefined,
      process: checkLength('process', process, PROCESS_MIN, PROCESS_MAX),
      questions: filledQuestions.length > 0 ? filledQuestions : undefined,
      advice: advice.trim() ? checkLength('advice', advice, 1, ADVICE_MAX) : undefined,
    };
  }

  if (draft.open.salary) {
    const { salary } = draft;
    const checkAnnual = (id: 'holidayBonusAnnual' | 'variableBonusAnnual' | 'stockAnnual') =>
      checkNumber(id, salary[id], { min: 0, max: 50_000_000, empty: '請填金額，沒有就填 0' });
    ensure('kind', salary.kind, '請選擇是在職薪資還是收到的 Offer');
    ensure('year', salary.year, '請選擇年度');

    input.salary = {
      kind: salary.kind as SalaryKind,
      year: Number(salary.year),
      baseMonthly: checkNumber('baseMonthly', salary.baseMonthly, {
        min: 10_000,
        max: 2_000_000,
        empty: '請填月底薪',
      }),
      guaranteedBonusMonths: checkNumber('guaranteedBonusMonths', salary.guaranteedBonusMonths, {
        min: 0,
        max: 24,
        decimals: 1,
        empty: '請填月數，沒有就填 0',
      }),
      holidayBonusAnnual: checkAnnual('holidayBonusAnnual'),
      variableBonusAnnual: checkAnnual('variableBonusAnnual'),
      stockAnnual: checkAnnual('stockAnnual'),
      yearsExperience: checkNumber('yearsExperience', salary.yearsExperience, {
        min: 0,
        max: 60,
        empty: '請填年資，未滿 1 年填 0',
      }),
      overtime: salary.overtime || undefined,
    };
  }

  return { errors, input };
}

import type {
  MyWorkplace,
  SaveWorkplace,
  WorkplaceAnswer,
  WorkplaceEmployment,
  WorkplaceQuestion,
} from '@careerpilot/shared';
import type { CompanyChoice } from '@/components/company/CompanyPicker';

export const WORKPLACE_EMPLOYMENT_LABEL: Record<WorkplaceEmployment, string> = {
  CURRENT: '在職',
  FORMER: '離職 3 年內',
};

interface Question {
  id: WorkplaceQuestion;
  ask: string;
  /** 問事實，不問感覺；YES 對員工最有利 */
  options: Record<WorkplaceAnswer, string>;
}

/** 三項分開呈現，不合成總分 */
export const WORKPLACE_THEMES: Array<{ title: string; questions: Question[] }> = [
  {
    title: '企業文化',
    questions: [
      {
        id: 'afterHours',
        ask: '下班後要回工作訊息嗎',
        options: { YES: '幾乎不用', PARTLY: '偶爾要', NO: '經常要' },
      },
      { id: 'leave', ask: '請假會被刁難嗎', options: { YES: '不會', PARTLY: '看主管或時機', NO: '常被刁難' } },
      {
        id: 'voice',
        ask: '提意見有人聽嗎',
        options: { YES: '會認真回應', PARTLY: '聽了但很少改變', NO: '沒人理或不敢提' },
      },
    ],
  },
  {
    title: '職涯發展',
    questions: [
      {
        id: 'raise',
        ask: '多久調薪或升遷一次',
        options: { YES: '一年內', PARTLY: '一到兩年', NO: '超過兩年或沒有過' },
      },
      {
        id: 'criteria',
        ask: '升遷標準有公開嗎',
        options: { YES: '有，也照著做', PARTLY: '有，但不一定照做', NO: '沒聽說過' },
      },
      {
        id: 'transfer',
        ask: '能內部轉調嗎',
        options: { YES: '可以，有人成功過', PARTLY: '可以，但很難', NO: '沒有管道' },
      },
    ],
  },
  {
    title: '教育訓練',
    questions: [
      { id: 'mentor', ask: '新人有人帶嗎', options: { YES: '有專人帶', PARTLY: '有問才教', NO: '自己摸索' } },
      {
        id: 'hours',
        ask: '一年大約受訓幾小時',
        options: { YES: '20 小時以上', PARTLY: '5–19 小時', NO: '不到 5 小時' },
      },
      {
        id: 'funding',
        ask: '外部課程誰出錢',
        options: { YES: '公司全出', PARTLY: '公司出一部分', NO: '自己出' },
      },
      {
        id: 'bond',
        ask: '受訓要簽服務年限嗎',
        options: { YES: '不用', PARTLY: '部分課程要', NO: '大多要' },
      },
    ],
  },
];

export const WORKPLACE_STATUS_LABEL: Record<MyWorkplace['statsStatus'], string> = {
  UNVERIFIED: 'Email 還沒驗證，驗證後才會送審核',
  PENDING: '等審核員看過後才計入統計',
  INCLUDED: '審核員看過了，已計入統計',
  EXCLUDED: '審核員沒有把這筆計入統計；內容有修改時會重新審核',
};

export interface WorkplaceDraft {
  company: CompanyChoice | null;
  employment: WorkplaceEmployment | '';
  /** 沒有的鍵就是不清楚 */
  answers: Partial<Record<WorkplaceQuestion, WorkplaceAnswer>>;
}

/** 選了填過的公司就帶出原本的回答；儲存是整筆覆蓋，不帶出來會把舊的回答清掉 */
export function draftFor(company: CompanyChoice | null, mine: MyWorkplace[]): WorkplaceDraft {
  const saved = company && mine.find((report) => report.company.id === company.id);
  if (!saved) return { company, employment: '', answers: {} };
  return { company, employment: saved.employment, answers: withoutEmpty(saved.answers) };
}

/** errors 的鍵為欄位 id，不是空的時候 input 不可送出 */
export function checkWorkplace({ company, employment, answers }: WorkplaceDraft): {
  errors: Record<string, string>;
  /** null 表示清單上沒有的公司 */
  companyId: number | null;
  input: SaveWorkplace;
} {
  const errors: Record<string, string> = {};
  const given = withoutEmpty(answers);
  if (!company) errors.company = '請從清單選擇公司；找不到時，選清單裡的「新增」';
  if (!employment) errors.employment = '請選擇在職或已離職';
  if (Object.keys(given).length === 0) errors.answers = '請至少回答一題';
  return {
    errors,
    companyId: company?.id ?? null,
    input: { employment: employment as WorkplaceEmployment, ...given },
  };
}

function withoutEmpty(
  answers: Partial<Record<WorkplaceQuestion, WorkplaceAnswer | null>>,
): WorkplaceDraft['answers'] {
  return Object.fromEntries(Object.entries(answers).filter(([, answer]) => answer));
}

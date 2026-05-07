// Path: src/components/CreatePost/types.ts
// CreatePostPage 表單欄位型別 — 給 react-hook-form 使用

export type ActiveTab = 'INTERVIEW' | 'WORK';

export type SalaryUnit = 'MONTHLY' | 'ANNUAL' | 'HOUR';
export type BonusUnit = 'MONTH_COUNT' | 'TWD_AMOUNT';
export type InterviewStatus = 'PASSED' | 'FAILED' | 'WAITING';

export interface CreatePostFormValues {
  // 用於 zod discriminated union 切分 INTERVIEW / WORK 兩套驗證
  type: ActiveTab;

  // 公司
  companyId?: number;
  companyName: string;
  taxId: string;
  industry: string;

  // 地點 / 時間
  city: string;
  department: string;
  interviewDate: string;
  startDate: string;

  // 職位 / 部門
  jobTitle: string;
  departmentSize: string;

  // 年資（僅 WORK 顯示，但欄位永遠存在）
  workYearsAtCompany: string;
  totalWorkYears: string;

  // 薪資
  salary: number;
  salaryUnit: SalaryUnit;
  bonusAmount: string;
  bonusUnit: BonusUnit;
  yearEndBonusAmount: string;
  yearEndBonusUnit: BonusUnit;
  annualIncludesAll: boolean;
  bonusType: BonusUnit;
  yearEndType: BonusUnit;

  // 評分
  environmentRating: number;
  hrRating: number;
  interviewContentRating: number;
  replyEfficiencyRating: number;
  workloadRating: number;
  overtimeRating: number;
  teamAtmosphereRating: number;
  managerStyleRating: number;
  futureDevelopmentRating: number;

  // 內容
  interviewStatus: InterviewStatus;
  interviewExperience: string;
  workContent: string;
  advice: string;
}

export const SALARY_UNITS: { value: SalaryUnit; label: string }[] = [
  { value: 'MONTHLY', label: '月薪' },
  { value: 'ANNUAL', label: '年薪' },
  { value: 'HOUR', label: '時薪' },
];

export const BONUS_UNITS: { value: BonusUnit; label: string }[] = [
  { value: 'MONTH_COUNT', label: '個月' },
  { value: 'TWD_AMOUNT', label: '元' },
];

export const DEPARTMENT_SIZES = ['1~10人', '11~30人', '31~100人', '100~300人', '300人以上'] as const;

export const DEFAULT_FORM_VALUES: CreatePostFormValues = {
  type: 'INTERVIEW',
  companyId: undefined,
  companyName: '',
  taxId: '',
  industry: '',
  city: '台北市',
  department: '',
  interviewDate: '',
  startDate: '',
  jobTitle: '',
  departmentSize: '1~10人',
  workYearsAtCompany: '',
  totalWorkYears: '',
  salary: 0,
  salaryUnit: 'MONTHLY',
  bonusAmount: '',
  bonusUnit: 'MONTH_COUNT',
  yearEndBonusAmount: '',
  yearEndBonusUnit: 'MONTH_COUNT',
  annualIncludesAll: true,
  bonusType: 'MONTH_COUNT',
  yearEndType: 'MONTH_COUNT',
  environmentRating: 3,
  hrRating: 3,
  interviewContentRating: 3,
  replyEfficiencyRating: 3,
  workloadRating: 3,
  overtimeRating: 3,
  teamAtmosphereRating: 3,
  managerStyleRating: 3,
  futureDevelopmentRating: 3,
  interviewStatus: 'PASSED',
  interviewExperience: '',
  workContent: '',
  advice: '',
};

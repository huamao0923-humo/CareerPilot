import type {
  AdminLogTarget,
  AuthorAction,
  CompanyAction,
  CompanyEditableField,
  CompanySize,
  CompanySizeBand,
  EditorialAction,
  EditorialContent,
  EditorialStatus,
  InterviewResult,
  JobStatus,
  LoginProvider,
  Market,
  MemberAction,
  ModerationAction,
  OfficialSalary,
  OvertimeLevel,
  ProgressOutcome,
  ProgressReview,
  ProgressStage,
  QaAction,
  QaKind,
  ReportReason,
  Role,
  SalaryKind,
  SalaryTiming,
  SubmissionStatus,
  WaitBand,
  WorkplaceAnswer,
  WorkplaceEmployment,
  WorkplaceQuestion,
  YearsBand,
} from '@careerpilot/shared';

export const ROLES = ['USER', 'MODERATOR', 'ADMIN', 'OWNER'] satisfies Role[];
export const JOB_STATUSES = [
  'EMPLOYED',
  'OPEN',
  'SEEKING',
  'STUDENT',
] satisfies JobStatus[];
export const LOGIN_PROVIDERS = ['google', 'line'] satisfies LoginProvider[];
export const OFFICIAL_SALARY_SOURCES = ['OPENAPI', 'MOPS'] satisfies Array<
  OfficialSalary['source']
>;
export const MARKETS = [
  'TWSE',
  'TPEX',
  'EMERGING',
  'PUBLIC',
] satisfies Market[];
export const COMPANY_SIZE_BANDS = [
  '1-66',
  '67-199',
  '200-499',
  '500-999',
  '1000-4999',
  '5000+',
] satisfies CompanySizeBand[];
export const COMPANY_SIZE_BASES = ['FILING', 'QUOTA'] satisfies Array<
  CompanySize['basis']
>;
export const SUBMISSION_STATUSES = [
  'PENDING',
  'PUBLISHED',
  'REJECTED',
  'HIDDEN',
] satisfies SubmissionStatus[];
export const INTERVIEW_RESULTS = [
  'OFFER',
  'REJECTED',
  'WAITING',
  'DECLINED',
] satisfies InterviewResult[];
export const SALARY_KINDS = ['CURRENT', 'OFFER'] satisfies SalaryKind[];
export const OVERTIME_LEVELS = [
  'NONE',
  'SOMETIMES',
  'OFTEN',
  'DAILY',
] satisfies OvertimeLevel[];
export const YEARS_BANDS = [
  '0-1',
  '1-3',
  '3-5',
  '5-10',
  '10+',
] satisfies YearsBand[];
export const REPORT_REASONS = [
  'FALSE_INFO',
  'PERSONAL_DATA',
  'DEFAMATION',
  'SPAM',
  'OTHER',
] satisfies ReportReason[];
export const MODERATION_ACTIONS = [
  'APPROVE',
  'REJECT',
  'HIDE',
  'RESTORE',
  'MARK_DISPUTED',
  'CLEAR_DISPUTED',
  'REQUEST_CONFIRMATION',
] satisfies ModerationAction['action'][];
export const AUTHOR_ACTIONS = [
  'SUSPEND',
  'UNSUSPEND',
] satisfies AuthorAction['action'][];
export const MEMBER_ACTIONS = [
  ...AUTHOR_ACTIONS,
  'GRANT_MODERATOR',
  'REVOKE_MODERATOR',
  'GRANT_ADMIN',
  'REVOKE_ADMIN',
] satisfies MemberAction['action'][];
export const COMPANY_ACTIONS = [
  'EDIT_COMPANY',
  'ACTIVATE_COMPANY',
  'MERGE_COMPANY',
] satisfies CompanyAction[];
export const COMPANY_EDITABLE_FIELDS = [
  'name',
  'shortName',
  'industry',
  'websiteUrl',
] satisfies CompanyEditableField[];
export const LOG_TARGETS = [
  'SUBMISSION',
  'EDITORIAL',
  'QA',
  'PROGRESS',
  'WORKPLACE',
  'COMPANY',
  'MEMBER',
] satisfies AdminLogTarget[];
export const EDITORIAL_KINDS = [
  'DEPARTMENTS',
  'HIRING_GUIDE',
  'COMPANY_GUIDE',
  'COMPANY_NOTES',
  'ROLE_PREP',
] satisfies EditorialContent['kind'][];
export const EDITORIAL_STATUSES = [
  'PENDING',
  'PUBLISHED',
  'WITHDRAWN',
] satisfies EditorialStatus[];
export const EDITORIAL_ACTIONS = [
  'APPROVE',
  'WITHDRAW',
] satisfies EditorialAction['action'][];
export const PROGRESS_STAGES = [
  'APPLIED',
  'TEST',
  'FIRST_INTERVIEW',
  'LATER_INTERVIEW',
] satisfies ProgressStage[];
export const PROGRESS_OUTCOMES = [
  'WAITING',
  'ADVANCED',
  'OFFER',
  'REJECTED',
  'NO_REPLY',
  'WITHDRAWN',
] satisfies ProgressOutcome[];
/** 由短到長，統計時依這個順序找中位數 */
export const WAIT_BANDS = ['D7', 'D14', 'D30', 'OVER_30'] satisfies WaitBand[];
export const SALARY_TIMINGS = [
  'JOB_POST',
  'BEFORE_INTERVIEW',
  'DURING_INTERVIEW',
  'WITH_OFFER',
  'NOT_YET',
] satisfies SalaryTiming[];
export type ProgressReviewStatus = 'PENDING' | 'INCLUDED' | 'EXCLUDED';
export const PROGRESS_REVIEW_STATUSES = [
  'PENDING',
  'INCLUDED',
  'EXCLUDED',
] satisfies ProgressReviewStatus[];
export const PROGRESS_ACTIONS = [
  'INCLUDE',
  'EXCLUDE',
] satisfies ProgressReview['action'][];
export const WORKPLACE_EMPLOYMENTS = [
  'CURRENT',
  'FORMER',
] satisfies WorkplaceEmployment[];
/** 由有利到不利，統計時依這個順序找中位數 */
export const WORKPLACE_ANSWERS = [
  'YES',
  'PARTLY',
  'NO',
] satisfies WorkplaceAnswer[];
/** 也是資料表的欄位名稱 */
export const WORKPLACE_QUESTIONS = [
  'afterHours',
  'leave',
  'voice',
  'raise',
  'criteria',
  'transfer',
  'mentor',
  'hours',
  'funding',
  'bond',
] satisfies WorkplaceQuestion[];
export const QA_KINDS = ['QUESTION', 'ANSWER'] satisfies QaKind[];
export const QA_ACTIONS = [
  'APPROVE',
  'REJECT',
  'HIDE',
  'RESTORE',
] satisfies QaAction['action'][];

/** 產生 CHECK 條件，讓資料庫與程式使用同一份清單。 */
export function isOneOf(column: string, values: readonly string[]): string {
  return `"${column}" IN (${values.map((value) => `'${value}'`).join(', ')})`;
}

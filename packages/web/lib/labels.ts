import type {
  InterviewResult,
  OvertimeLevel,
  ReportReason,
  SalaryKind,
  SubmissionStatus,
} from '@careerpilot/shared';

export const INTERVIEW_RESULT_LABEL: Record<InterviewResult, string> = {
  OFFER: '錄取',
  REJECTED: '未錄取',
  WAITING: '等待通知',
  DECLINED: '婉拒 Offer',
};

export const SALARY_KIND_LABEL: Record<SalaryKind, string> = {
  CURRENT: '在職薪資',
  OFFER: '收到的 Offer',
};

export const OVERTIME_LABEL: Record<OvertimeLevel, string> = {
  NONE: '幾乎不加班',
  SOMETIMES: '偶爾加班',
  OFTEN: '經常加班',
  DAILY: '幾乎每天加班',
};

export const SUBMISSION_STATUS_LABEL: Record<SubmissionStatus, string> = {
  PENDING: '審核中',
  PUBLISHED: '已公開',
  REJECTED: '已退回',
  HIDDEN: '已下架',
};

export const REPORT_REASON_LABEL: Record<ReportReason, string> = {
  FALSE_INFO: '內容不實',
  PERSONAL_DATA: '洩漏個人資料或營業秘密',
  DEFAMATION: '涉及誹謗或侮辱',
  SPAM: '廣告或灌水',
  OTHER: '其他',
};

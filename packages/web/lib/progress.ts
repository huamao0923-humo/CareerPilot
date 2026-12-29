import type {
  MyProgress,
  ProgressOutcome,
  ProgressPhase,
  ProgressStage,
  SalaryTiming,
  SampleBand,
  SaveProgress,
  WaitBand,
} from '@careerpilot/shared';
import type { CompanyChoice } from '@/components/company/CompanyPicker';

export const PROGRESS_STAGE_LABEL: Record<ProgressStage, string> = {
  APPLIED: '投履歷',
  TEST: '測驗或作業',
  FIRST_INTERVIEW: '第一次面試',
  LATER_INTERVIEW: '第二次以後的面試',
};

export const PROGRESS_OUTCOME_LABEL: Record<ProgressOutcome, string> = {
  WAITING: '還在等',
  ADVANCED: '進下一關',
  OFFER: '錄取',
  REJECTED: '未錄取',
  NO_REPLY: '超過 30 天沒消息',
  WITHDRAWN: '自己退出',
};

/** 個人紀錄用；NO_REPLY 沒有等待級距 */
export const WAIT_BAND_LABEL: Record<WaitBand, string> = {
  D7: '7 天內',
  D14: '8–14 天',
  D30: '15–30 天',
  OVER_30: '超過 30 天',
};

/** 統計用；超過 30 天的級距包含一直沒消息的人 */
export const STATS_WAIT_LABEL: Record<WaitBand, string> = {
  ...WAIT_BAND_LABEL,
  OVER_30: '超過 30 天或沒消息',
};

export const SALARY_TIMING_LABEL: Record<SalaryTiming, string> = {
  JOB_POST: '職缺上就寫了',
  BEFORE_INTERVIEW: '面試前',
  DURING_INTERVIEW: '面試時',
  WITH_OFFER: '給 Offer 時',
  NOT_YET: '還沒說',
};

export const PROGRESS_PHASE_LABEL: Record<ProgressPhase, string> = {
  APPLICATION: '投履歷後',
  INTERVIEW: '測驗或面試後',
};

export const SAMPLE_BAND_LABEL: Record<SampleBand, string> = {
  '3-4': '3–4 人',
  '5-9': '5–9 人',
  '10-19': '10–19 人',
  '20+': '20 人以上',
};

/** 計入狀態用白話說明；還在等與自己退出的，就算同意也不算進等待時間 */
export function describeStatsStatus({ statsStatus, outcome }: Pick<MyProgress, 'statsStatus' | 'outcome'>): string {
  if (statsStatus === 'PRIVATE') return '沒有計入統計，只留給自己看';
  if (statsStatus === 'UNVERIFIED') return '你同意計入統計，但 Email 還沒驗證，所以還沒計入';
  if (statsStatus === 'EXCLUDED') return '審核員沒有把這筆計入統計；內容有修改時會重新審核';
  if (outcome === 'WAITING') return '你同意計入統計，更新結果後才會算進等待時間';
  if (outcome === 'WITHDRAWN') return '你同意計入統計，但自己退出的不會算進等待時間';
  return statsStatus === 'PENDING' ? '等審核員看過後才計入統計' : '審核員看過了，可以計入統計';
}

/** 台灣日期 'YYYY-MM-DD'；台灣沒有日光節約時間，固定為 UTC+8 */
export function taipeiDate(now: Date): string {
  return new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** 兩個 'YYYY-MM-DD' 相差的天數 */
export function daysWaiting(since: string, today: string): number {
  return (Date.parse(today) - Date.parse(since)) / (24 * 60 * 60 * 1000);
}

/** 一年前的同一天，還在等的起始日最早可以選到這天 */
export function oldestWaitingDate(today: string): string {
  return `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`;
}

/** 可以選的月份，本月在前，最早到兩年前的同一個月 */
export function recentMonths(today: string): string[] {
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: 25 }, (_, index) =>
    new Date(Date.UTC(year, month - 1 - index, 1)).toISOString().slice(0, 7),
  );
}

export interface ProgressDraft {
  company: CompanyChoice | null;
  roleSlug: string | null;
  stage: ProgressStage | '';
  outcome: ProgressOutcome | '';
  waitingSince: string;
  month: string;
  waitBand: WaitBand | '';
  salaryTiming: SalaryTiming | '';
  shareInStats: boolean;
}

export function emptyProgress(company: CompanyChoice | null, roleSlug: string | null): ProgressDraft {
  return {
    company,
    roleSlug,
    stage: '',
    outcome: '',
    waitingSince: '',
    month: '',
    waitBand: '',
    salaryTiming: '',
    shareInStats: false,
  };
}

/** 修改既有紀錄用。還在等的不預選等待級距：結果可能早就收到，算到今天會太長。 */
export function draftFromProgress(report: MyProgress): ProgressDraft {
  const { company, role, stage, outcome, month, waitingSince, waitBand, salaryTiming, shareInStats } = report;
  return {
    company,
    roleSlug: role.slug,
    stage,
    outcome,
    waitingSince: waitingSince ?? '',
    month,
    waitBand: waitBand ?? '',
    salaryTiming: salaryTiming ?? '',
    shareInStats,
  };
}

export const needsWaitBand = (outcome: ProgressOutcome | '') =>
  outcome === 'ADVANCED' || outcome === 'OFFER' || outcome === 'REJECTED';

/**
 * 檢查表單並組成 API 格式；errors 的鍵為欄位 id，不是空的時候 input 不可送出。
 * saved 為修改前的內容：日期沒改就不重查範圍，時間久了仍可以取消同意。
 */
export function checkProgress(
  draft: ProgressDraft,
  today: string,
  saved?: Pick<ProgressDraft, 'waitingSince' | 'month'>,
): { errors: Record<string, string>; input: SaveProgress } {
  const { company, roleSlug, stage, outcome, waitingSince, month, waitBand, salaryTiming, shareInStats } = draft;
  const errors: Record<string, string> = {};
  const ensure = (id: string, ok: unknown, message: string) => {
    if (!ok) errors[id] = message;
  };

  ensure('company', company, '請從清單選擇公司；找不到時，選清單裡的「新增」');
  ensure('role', roleSlug, '請從清單選擇最接近的職稱');
  ensure('stage', stage, '請選擇是哪一關');
  ensure('outcome', outcome, '請選擇結果');
  if (outcome === 'WAITING') {
    ensure(
      'waitingSince',
      (waitingSince && waitingSince === saved?.waitingSince) ||
        (waitingSince >= oldestWaitingDate(today) && waitingSince <= today),
      '請選擇日期，可以選一年前到今天',
    );
  } else if (outcome) {
    ensure('month', (month && month === saved?.month) || recentMonths(today).includes(month), '請選擇月份');
    // 月初到今天都還沒超過 30 天，就不可能等超過 30 天
    if (month && (outcome === 'NO_REPLY' || (needsWaitBand(outcome) && waitBand === 'OVER_30')))
      ensure(
        'month',
        daysWaiting(`${month}-01`, today) > 30,
        '這個月份到今天還沒超過 30 天，請確認月份、結果或等待時間',
      );
  }
  if (needsWaitBand(outcome)) ensure('waitBand', waitBand, '請選擇等了多久');

  return {
    errors,
    input: {
      ...(company?.id ? { companyId: company.id } : { newCompanyName: company?.name }),
      roleSlug: roleSlug ?? '',
      stage: stage as ProgressStage,
      outcome: outcome as ProgressOutcome,
      ...(outcome === 'WAITING' ? { waitingSince } : { month }),
      ...(needsWaitBand(outcome) && { waitBand: waitBand as WaitBand }),
      ...(salaryTiming && { salaryTiming }),
      shareInStats,
    },
  };
}

/** 同公司、同職務的紀錄放在一起；順序沿用傳入的順序（最近更新的在前）。 */
export function groupProgress(reports: MyProgress[]): MyProgress[][] {
  const groups = new Map<string, MyProgress[]>();
  for (const report of reports) {
    const key = `${report.company.id}/${report.role.slug}`;
    groups.set(key, [...(groups.get(key) ?? []), report]);
  }
  return [...groups.values()];
}

/** 紀錄只有月份，同月按新增順序排列，編輯舊紀錄不會改變順序。 */
export function timelineOrder(reports: MyProgress[]): MyProgress[] {
  return [...reports].sort((a, b) => a.month.localeCompare(b.month) || a.id - b.id);
}

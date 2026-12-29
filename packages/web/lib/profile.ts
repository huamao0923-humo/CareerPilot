import type { JobStatus, MyExperience, MyProfile, SaveExperience, SaveProfile } from '@careerpilot/shared';

export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  EMPLOYED: '在職',
  OPEN: '在職，想換工作',
  SEEKING: '求職中',
  STUDENT: '學生',
};

/** 「我的投稿與帳號」的投稿紀錄分頁 */
export const RECORDS_HREF = '/profile?tab=records';

/** 鍵為欄位 id；不是空的時候 input 不可送出 */
type Checked<T> = { errors: Record<string, string>; input: T };

/** 去掉首尾空白後以字元計算，與後端一致 */
const countChars = (text: string) => [...text.trim()].length;

/** 沒有選的欄位是空字串 */
export interface IdentityDraft {
  nickname: string;
  jobStatus: JobStatus | '';
  roleSlug: string;
  yearsExperience: string;
  city: string;
}

export function identityDraft(profile: MyProfile): IdentityDraft {
  return {
    nickname: profile.nickname,
    jobStatus: profile.jobStatus ?? '',
    roleSlug: profile.role?.slug ?? '',
    yearsExperience: profile.yearsExperience?.toString() ?? '',
    city: profile.city ?? '',
  };
}

export function checkIdentity(draft: IdentityDraft): Checked<SaveProfile> {
  const errors: Record<string, string> = {};
  const length = countChars(draft.nickname);
  if (length < 2 || length > 20) errors.nickname = '暱稱需為 2 到 20 個字';
  // 接受全形數字
  const years = draft.yearsExperience.normalize('NFKC').trim();
  if (years && !(/^\d+$/.test(years) && Number(years) <= 60)) errors.yearsExperience = '請填 0 到 60 的整數';
  return {
    errors,
    input: {
      nickname: draft.nickname.trim(),
      jobStatus: draft.jobStatus || null,
      roleSlug: draft.roleSlug || null,
      yearsExperience: years ? Number(years) : null,
      city: draft.city || null,
    },
  };
}

export interface ExperienceDraft {
  companyName: string;
  jobTitle: string;
  startYear: string;
  startMonth: string;
  isCurrent: boolean;
  endYear: string;
  endMonth: string;
  description: string;
}

export function experienceDraft(saved?: MyExperience): ExperienceDraft {
  const [startYear = '', startMonth = ''] = saved?.startMonth.split('-') ?? [];
  const [endYear = '', endMonth = ''] = saved?.endMonth?.split('-') ?? [];
  return {
    companyName: saved?.companyName ?? '',
    jobTitle: saved?.jobTitle ?? '',
    startYear,
    startMonth,
    isCurrent: saved ? saved.endMonth === null : false,
    endYear,
    endMonth,
    description: saved?.description ?? '',
  };
}

export const DESCRIPTION_MAX = 1000;

/** thisMonth 為 'YYYY-MM' */
export function checkExperience(draft: ExperienceDraft, thisMonth: string): Checked<SaveExperience> {
  const errors: Record<string, string> = {};
  const startMonth = `${draft.startYear}-${draft.startMonth}`;
  const endMonth = draft.isCurrent ? null : `${draft.endYear}-${draft.endMonth}`;

  if (!draft.companyName) errors.companyName = '請從清單選擇公司；找不到時，選清單裡的「新增」';
  const titleLength = countChars(draft.jobTitle);
  if (titleLength < 1 || titleLength > 50) errors.jobTitle = titleLength ? '最多 50 個字' : '請填寫';
  if (!draft.startYear || !draft.startMonth) errors.startMonth = '請選擇年份與月份';
  else if (startMonth > thisMonth) errors.startMonth = '不能晚於這個月';
  if (endMonth) {
    if (!draft.endYear || !draft.endMonth) errors.endMonth = '請選擇年份與月份，或勾選「目前還在這裡工作」';
    else if (endMonth > thisMonth) errors.endMonth = '不能晚於這個月';
    else if (!errors.startMonth && endMonth < startMonth) errors.endMonth = '不能早於到職時間';
  }
  const length = countChars(draft.description);
  if (length > DESCRIPTION_MAX) errors.description = `最多 ${DESCRIPTION_MAX} 個字，目前 ${length} 個字`;

  return {
    errors,
    input: {
      companyName: draft.companyName,
      jobTitle: draft.jobTitle.trim(),
      startMonth,
      endMonth,
      description: draft.description.trim() || null,
    },
  };
}

/** 與後端相同：在職的在前，其餘依離職、到職時間由近到遠 */
export function sortExperiences(experiences: MyExperience[]): MyExperience[] {
  const key = ({ startMonth, endMonth }: MyExperience) => `${endMonth ?? '9999-99'}/${startMonth}`;
  return [...experiences].sort((a, b) => key(b).localeCompare(key(a)) || b.id - a.id);
}

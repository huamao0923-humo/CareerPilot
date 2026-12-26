import type { AdminEditorialItem, CompanyNoteTopic, DepartmentCategoryCode, EditorialStatus } from '@careerpilot/shared';

export type EditorialKind = AdminEditorialItem['kind'];

export const EDITORIAL_STATUS_LABEL: Record<EditorialStatus, string> = {
  PENDING: '待審核',
  PUBLISHED: '已公開',
  WITHDRAWN: '已下架',
};

export const EDITORIAL_KIND_LABEL: Record<EditorialKind, string> = {
  DEPARTMENTS: '部門',
  HIRING_GUIDE: '招募流程',
  COMPANY_GUIDE: '公司導覽',
  COMPANY_NOTES: '公司重點整理',
  ROLE_PREP: '職務準備',
};

export const NOTE_TOPIC_LABEL: Record<CompanyNoteTopic, string> = { INTERVIEW: '面試', SALARY: '薪資' };

/** 名稱與順序和後端的 department-categories.data.ts 相同 */
export const DEPARTMENT_CATEGORY_LABEL: Record<DepartmentCategoryCode, string> = {
  BIZ: '事業群與產品線',
  RND: '研發與技術',
  MFG: '製造與工程維修',
  OPS: '營運與現場服務',
  QAS: '品質與安全',
  SCM: '採購與供應鏈',
  SAL: '業務與客戶服務',
  MKT: '行銷、品牌與公關',
  ITD: '資訊、數據與資安',
  FIN: '財務、會計與投資',
  HRA: '人力資源與培訓',
  LGR: '法務、法遵、稽核與風險',
  STR: '經營策略與永續',
  ADM: '行政、廠務與職安環保',
};

/** 清單與標題用的兩行文字 */
export function editorialTitle(item: AdminEditorialItem): [title: string, detail: string] {
  const company = item.company?.name ?? '沒有對應公司';
  switch (item.kind) {
    case 'DEPARTMENTS':
      return [company, `${item.payload.departments.length} 個部門`];
    case 'HIRING_GUIDE':
      return [company, item.payload.audience];
    case 'COMPANY_GUIDE':
      return [company, item.payload.title];
    case 'COMPANY_NOTES':
      return [company, `${item.payload.notes.length} 則重點`];
    case 'ROLE_PREP':
      return [item.roles[0]?.name ?? '沒有對應職務', '面試準備'];
  }
}

import type { AdminLog, AdminLogTarget } from '@careerpilot/shared';

export const LOG_ACTION_LABEL: Record<AdminLog['action'], string> = {
  APPROVE: '通過',
  REJECT: '退回',
  HIDE: '下架',
  RESTORE: '恢復公開',
  MARK_DISPUTED: '標註涉及爭議',
  CLEAR_DISPUTED: '取消爭議標註',
  REQUEST_CONFIRMATION: '請作者確認',
  WITHDRAW: '下架',
  INCLUDE: '計入統計',
  EXCLUDE: '不計入統計',
  RESOLVE_REPORT: '檢舉結案',
  SUSPEND: '停用帳號',
  UNSUSPEND: '恢復帳號',
  GRANT_MODERATOR: '設為審核員',
  REVOKE_MODERATOR: '取消審核員',
  GRANT_ADMIN: '設為管理員',
  REVOKE_ADMIN: '取消管理員',
  EDIT_COMPANY: '修改公司',
  ACTIVATE_COMPANY: '公開公司',
  MERGE_COMPANY: '合併公司',
};

export const LOG_TARGET_LABEL: Record<AdminLogTarget, string> = {
  SUBMISSION: '投稿',
  EDITORIAL: '編輯內容',
  QA: '職稱問答',
  PROGRESS: '進度回報',
  WORKPLACE: '工作體驗',
  COMPANY: '公司',
  MEMBER: '會員',
};

/** 從投稿或問答停用作者時，對象是那則內容，要寫清楚停用的是作者 */
export function logActionLabel({ action, target }: AdminLog): string {
  const onAuthor = target && target.type !== 'MEMBER';
  if (onAuthor && action === 'SUSPEND') return '停用作者帳號';
  if (onAuthor && action === 'UNSUSPEND') return '恢復作者帳號';
  return LOG_ACTION_LABEL[action];
}

'use client';

import type { AuthorAction } from '@careerpilot/shared';
import { useAuth } from '@/components/providers/AuthProvider';
import { api } from '@/lib/api';
import { isAdmin } from '@/lib/staff';
import { ActionDialog, FormProblem } from './ActionDialog';
import { NoteField, readNote } from './NoteField';
import type { ReviewState } from './SubmissionReview';

interface AuthorSuspensionProps extends ReviewState {
  /** 用哪一篇投稿或哪一則問答指定作者 */
  target: Pick<AuthorAction, 'targetType' | 'id'>;
  suspended: boolean;
}

/** 不必知道作者是誰就能停用；只有管理員以上看得到 */
export function AuthorSuspension({ target, suspended, busy, onDone }: AuthorSuspensionProps) {
  const { user } = useAuth();
  if (!isAdmin(user)) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4 text-sm">
      <p className="text-muted-foreground">
        {suspended ? '這位作者的帳號已停用。' : '作者多次違規或灌水時，可以停用帳號。'}
      </p>
      <ActionDialog
        key={String(suspended)}
        trigger={suspended ? '恢復作者帳號' : '停用作者帳號'}
        title={suspended ? '恢復作者帳號？' : '停用作者帳號？'}
        description={
          suspended
            ? '恢復後，這位作者可以再登入與投稿。'
            : '停用後，這位作者會立即登出，不能再登入或投稿。已公開的內容不會自動下架，需要時請另外處理。之後可以恢復。'
        }
        submitLabel={suspended ? '恢復' : '停用'}
        destructive={!suspended}
        disabled={busy}
        onDone={onDone}
        onSubmit={async (form) => {
          const note = readNote(form);
          if (!suspended && !note) throw new FormProblem('請填寫停用原因');
          await api.actOnAuthor({ ...target, action: suspended ? 'UNSUSPEND' : 'SUSPEND', note });
          return suspended ? '已恢復作者帳號' : '已停用作者帳號';
        }}
      >
        <NoteField label={suspended ? '說明（選填）' : '停用原因'} required={!suspended} />
      </ActionDialog>
    </div>
  );
}

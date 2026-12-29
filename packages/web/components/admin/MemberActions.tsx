'use client';

import type { AdminMember, Me } from '@careerpilot/shared';
import { api } from '@/lib/api';
import { ActionDialog, FormProblem } from './ActionDialog';
import { NoteField, readNote } from './NoteField';

export function MemberActions({ member, viewer }: { member: AdminMember; viewer: Pick<Me, 'id' | 'role'> }) {
  const { id, email, role, suspendedAt, emailVerified } = member;
  const isOwner = viewer.role === 'OWNER';
  if (id === viewer.id) return <span className="text-muted-foreground">你自己</span>;
  if (role === 'OWNER' || (role === 'ADMIN' && !isOwner)) {
    return <span className="text-muted-foreground">不能變更</span>;
  }

  const grantAdmin = isOwner && emailVerified && (
    <ActionDialog
      key="grant-admin"
      trigger="設為管理員"
      title="設為管理員？"
      description={`${email} 除了審核內容，還可以管理公司與會員、停用帳號、設定審核員，也看得到所有會員的 Email。看不到哪則內容是誰寫的，也不能任免管理員。`}
      submitLabel="設為管理員"
      onSubmit={async () => {
        await api.actOnMember(id, { action: 'GRANT_ADMIN' });
        return '已設為管理員';
      }}
    />
  );

  if (role === 'ADMIN') {
    return (
      <ActionDialog
        key="revoke-admin"
        trigger="取消管理員"
        title="取消管理員身分？"
        description={`${email} 會變回一般會員，立即不能進入後台，帳號與內容不受影響。`}
        submitLabel="取消管理員"
        destructive
        onSubmit={async () => {
          await api.actOnMember(id, { action: 'REVOKE_ADMIN' });
          return '已取消管理員身分';
        }}
      />
    );
  }

  if (role === 'MODERATOR') {
    return (
      <div className="flex gap-2">
        {grantAdmin}
        <ActionDialog
          key="revoke"
          trigger="取消審核員"
          title="取消審核員身分？"
          description={`${email} 會立即不能進入後台，帳號與內容不受影響。`}
          submitLabel="取消審核員"
          destructive
          onSubmit={async () => {
            await api.actOnMember(id, { action: 'REVOKE_MODERATOR' });
            return '已取消審核員身分';
          }}
        />
      </div>
    );
  }

  if (suspendedAt) {
    return (
      <ActionDialog
        key="unsuspend"
        trigger="恢復帳號"
        title="恢復這個帳號？"
        description={`${email} 可以再登入與投稿。`}
        submitLabel="恢復"
        onSubmit={async (form) => {
          await api.actOnMember(id, { action: 'UNSUSPEND', note: readNote(form) });
          return '已恢復帳號';
        }}
      >
        <NoteField label="說明（選填）" />
      </ActionDialog>
    );
  }

  return (
    <div className="flex gap-2">
      {emailVerified && (
        <ActionDialog
          key="grant"
          trigger="設為審核員"
          title="設為審核員？"
          description={`${email} 可以進入後台審核內容，也看得到未公開的投稿；不能管理公司與會員。請確認這是你認識的人。`}
          submitLabel="設為審核員"
          onSubmit={async () => {
            await api.actOnMember(id, { action: 'GRANT_MODERATOR' });
            return '已設為審核員';
          }}
        />
      )}
      {grantAdmin}
      <ActionDialog
        key="suspend"
        trigger="停用"
        title="停用這個帳號？"
        description={`${email} 會立即登出，不能再登入或投稿。已公開的內容不會自動下架。之後可以恢復。`}
        submitLabel="停用"
        destructive
        onSubmit={async (form) => {
          const note = readNote(form);
          if (!note) throw new FormProblem('請填寫停用原因');
          await api.actOnMember(id, { action: 'SUSPEND', note });
          return '已停用帳號';
        }}
      >
        <NoteField label="停用原因" required />
      </ActionDialog>
    </div>
  );
}

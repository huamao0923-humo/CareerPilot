'use client';

import Link from 'next/link';
import { ClipboardList, LockKeyhole, Mail, Plus } from 'lucide-react';
import { NorthStar, Pathway } from '@/components/brand/Pathway';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';

export function MemberPanel() {
  const { user } = useAuth();
  return (
    <section className="member-panel on-dark" aria-labelledby="member-heading">
      <Pathway />
      <p className="compass-label">
        <NorthStar />
        職場天眼會員
      </p>
      <h2 id="member-heading">
        從投履歷到面試，<br />
        進度一目瞭然
      </h2>
      <p>記下應徵的公司和職稱，<br />隨時查看面試結果和等待天數。</p>
      <div className="member-actions">
        {user ? (
          <>
            <Button asChild variant="ghost">
              <Link href="/progress"><ClipboardList /> 我的應徵紀錄</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/progress/new"><Plus /> 新增紀錄</Link>
            </Button>
          </>
        ) : (
          <>
            <Button asChild variant="ghost">
              <Link href="/register?from=%2Fprogress"><Mail /> 使用 Email 註冊</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/login?from=%2Fprogress">會員登入</Link>
            </Button>
          </>
        )}
      </div>
      <p className="mt-4 flex items-center gap-2 text-sm">
        <LockKeyhole size={15} aria-hidden /> 個人應徵紀錄只有你能查看
      </p>
    </section>
  );
}

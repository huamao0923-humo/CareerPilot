'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Loader2, Trash2, Users } from 'lucide-react';
import { toast } from 'sonner';
import type { CompanyRef, MyWorkplace as Report } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { FormError } from '@/components/blocks/FormError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { companyHref } from '@/lib/halls';
import { WORKPLACE_EMPLOYMENT_LABEL, WORKPLACE_STATUS_LABEL } from '@/lib/workplace';

export function MyWorkplace({ initial }: { initial: Report[] }) {
  const [reports, setReports] = useState(initial);
  const heading = useRef<HTMLHeadingElement>(null);

  // 按下的按鈕會隨之消失，先更新畫面再把焦點移到標題
  const handleDeleted = (id: number) => {
    flushSync(() => setReports((current) => current.filter(({ company }) => company.id !== id)));
    heading.current?.focus();
    toast.success('已刪除');
  };

  return (
    <section id="workplace" className="scroll-mt-20">
      <h2 ref={heading} tabIndex={-1} className="mb-5 text-xl font-bold tracking-tight md:text-2xl">
        我的工作體驗 <span className="tabular-nums">{reports.length}</span> 家
      </h2>
      {reports.length === 0 ? (
        <EmptyState
          icon={<Users />}
          title="還沒有回報工作體驗"
          description="待過的公司文化、升遷和訓練怎麼樣？點選就好，單筆不會公開。"
          action={
            <Button asChild variant="outline">
              <Link href="/workplace/new">回報工作體驗</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {reports.map(({ company, isNewCompany, employment, answers, statsStatus }) => (
            <li key={company.id} className="rounded-[var(--radius-lg)] border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold break-words">
                  {isNewCompany ? (
                    company.name
                  ) : (
                    <Link href={companyHref(company.id, 'workplace')} className="underline-offset-4 hover:underline">
                      {company.name}
                    </Link>
                  )}
                </h3>
                <Badge variant="secondary">{WORKPLACE_EMPLOYMENT_LABEL[employment]}</Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                回答了 {Object.values(answers).filter(Boolean).length} 題。{WORKPLACE_STATUS_LABEL[statsStatus]}。
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={`/workplace/new?company=${company.id}`} aria-label={`修改：${company.name}`}>
                    修改
                  </Link>
                </Button>
                <DeleteWorkplace company={company} onDeleted={() => handleDeleted(company.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DeleteWorkplace({ company, onDeleted }: { company: CompanyRef; onDeleted: () => void }) {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await api.deleteWorkplace(company.id);
      onDeleted();
    } catch (cause) {
      setError(readableError(cause));
      setDeleting(false);
    }
  };

  return (
    <Dialog onOpenChange={() => setError('')}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive" aria-label={`刪除工作體驗：${company.name}`}>
          <Trash2 /> 刪除
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>刪除這筆工作體驗？</DialogTitle>
          <DialogDescription>{company.name}。刪除後無法復原；如果已計入統計，也會從統計中移除。</DialogDescription>
        </DialogHeader>
        <FormError message={error} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
            {deleting && <Loader2 className="animate-spin" />} 刪除
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BriefcaseBusiness, Loader2, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { MyExperience } from '@careerpilot/shared';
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
import { formatMonth } from '@/lib/format';
import { sortExperiences } from '@/lib/profile';
import { ExperienceForm } from './ExperienceForm';

interface ExperiencesProps {
  initial: MyExperience[];
  /** 'YYYY-MM' */
  thisMonth: string;
}

export function Experiences({ initial, thisMonth }: ExperiencesProps) {
  const [experiences, setExperiences] = useState(initial);
  /** 正在編輯的編號；一次只開一張表單 */
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // 按下的按鈕會隨之消失，先更新畫面再把焦點移到標題
  const settle = (change: () => void) => {
    flushSync(change);
    heading.current?.focus();
  };
  const close = () => settle(() => setEditing(null));
  const handleSaved = (saved: MyExperience) => {
    settle(() => {
      setExperiences((current) => sortExperiences([...current.filter(({ id }) => id !== saved.id), saved]));
      setEditing(null);
    });
    toast.success('已儲存工作經歷');
  };
  const handleDeleted = (id: number) => {
    settle(() => setExperiences((current) => current.filter((item) => item.id !== id)));
    toast.success('已刪除');
  };

  const addButton = (
    <Button size="sm" variant="outline" onClick={() => setEditing('new')}>
      <Plus /> 新增經歷
    </Button>
  );

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 ref={heading} tabIndex={-1} className="text-xl font-bold tracking-tight md:text-2xl">
          工作經歷 <span className="tabular-nums">{experiences.length}</span> 筆
        </h2>
        {editing === null && experiences.length > 0 && addButton}
      </div>
      {editing === 'new' && (
        <div className="mb-4 rounded-[var(--radius-lg)] border bg-card p-5 md:p-6">
          <ExperienceForm thisMonth={thisMonth} onSaved={handleSaved} onCancel={close} />
        </div>
      )}
      {experiences.length === 0 ? (
        editing === null && (
          <EmptyState
            icon={<BriefcaseBusiness />}
            title="還沒有工作經歷"
            description="記下待過的公司、職務和時間，只有你自己看得到。"
            action={addButton}
          />
        )
      ) : (
        <ul className="divide-y rounded-[var(--radius-lg)] border bg-card">
          {experiences.map((experience) => (
            <li key={experience.id} className="p-5 md:p-6">
              {editing === experience.id ? (
                <ExperienceForm saved={experience} thisMonth={thisMonth} onSaved={handleSaved} onCancel={close} />
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold break-words">{experience.jobTitle}</h3>
                    {experience.endMonth === null && <Badge variant="success">在職</Badge>}
                  </div>
                  <p className="mt-1 text-sm break-words">{experience.companyName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatMonth(experience.startMonth)} – {experience.endMonth ? formatMonth(experience.endMonth) : '現在'}
                  </p>
                  {experience.description && (
                    <p className="mt-3 text-sm leading-relaxed break-words whitespace-pre-line">
                      {experience.description}
                    </p>
                  )}
                  {editing === null && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={`修改：${experience.companyName} ${experience.jobTitle}`}
                        onClick={() => setEditing(experience.id)}
                      >
                        修改
                      </Button>
                      <DeleteExperience experience={experience} onDeleted={() => handleDeleted(experience.id)} />
                    </div>
                  )}
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function DeleteExperience({ experience, onDeleted }: { experience: MyExperience; onDeleted: () => void }) {
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const name = `${experience.companyName} ${experience.jobTitle}`;

  const handleDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await api.deleteExperience(experience.id);
      onDeleted();
    } catch (cause) {
      setError(readableError(cause));
      setDeleting(false);
    }
  };

  return (
    <Dialog onOpenChange={() => setError('')}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive" aria-label={`刪除經歷：${name}`}>
          <Trash2 /> 刪除
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>刪除這筆經歷？</DialogTitle>
          <DialogDescription>{name}。刪除後無法復原。</DialogDescription>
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

'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { Flag, Loader2 } from 'lucide-react';
import type { CreateReport, ReportReason } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { findFormError } from '@/lib/form';
import { REPORT_REASON_LABEL } from '@/lib/labels';
import { REPORT_TARGET_LABEL } from '@/lib/qa';

type ReportDialogProps = Pick<CreateReport, 'targetType' | 'publicId'>;

export function ReportDialog(target: ReportDialogProps) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground"
          aria-label={`檢舉這則${REPORT_TARGET_LABEL[target.targetType]}`}
        >
          <Flag /> 檢舉
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* 內容在關閉時卸載，下次打開就是全新的表單 */}
        <ReportForm {...target} />
      </DialogContent>
    </Dialog>
  );
}

function ReportForm({ targetType, publicId }: ReportDialogProps) {
  const id = useId();
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>已收到檢舉</DialogTitle>
          <DialogDescription>
            審核員會查看這則內容。審核期間內容可能仍會顯示，確認有問題才會處理。
          </DialogDescription>
        </DialogHeader>
        <DialogClose asChild>
          <Button className="justify-self-end">關閉</Button>
        </DialogClose>
      </>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = findFormError(event.currentTarget, {
      reason: '請選擇檢舉原因',
      detail: '說明至少要寫 10 個字',
      contactEmail: 'Email 格式不正確；不想留可以空白',
    });
    if (invalid) {
      setError(invalid);
      return;
    }
    const form = new FormData(event.currentTarget);
    setError('');
    setSending(true);
    try {
      await api.createReport({
        targetType,
        publicId,
        reason: form.get('reason') as ReportReason,
        detail: String(form.get('detail')).trim(),
        contactEmail: String(form.get('contactEmail')).trim() || undefined,
      });
      setSent(true);
    } catch (cause) {
      setError(readableError(cause));
      setSending(false);
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>檢舉這則內容</DialogTitle>
        <DialogDescription>
          不需要登入。檢舉不會自動下架，審核員會依
          <Link href="/guidelines" target="_blank" className="text-primary underline underline-offset-2">
            投稿與檢舉規範
          </Link>
          處理。
        </DialogDescription>
      </DialogHeader>
      <form noValidate onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={`${id}-reason`}>原因</Label>
          <Select id={`${id}-reason`} name="reason" required defaultValue="">
            <option value="" disabled>
              請選擇
            </option>
            {Object.entries(REPORT_REASON_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${id}-detail`}>說明</Label>
          <Textarea
            id={`${id}-detail`}
            name="detail"
            required
            minLength={10}
            maxLength={2000}
            placeholder="請指出哪一段有問題，以及原因（至少 10 個字）"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${id}-email`}>聯絡 Email（選填）</Label>
          <Input
            id={`${id}-email`}
            name="contactEmail"
            type="email"
            autoComplete="email"
            aria-describedby={`${id}-email-hint`}
          />
          <p id={`${id}-email-hint`} className="text-xs text-muted-foreground">
            只有審核員看得到，用來在需要時向你確認細節。
          </p>
        </div>
        <FormError message={error} />
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button type="button" variant="outline">
              取消
            </Button>
          </DialogClose>
          <Button type="submit" disabled={sending}>
            {sending && <Loader2 className="animate-spin" />} 送出檢舉
          </Button>
        </div>
      </form>
    </>
  );
}

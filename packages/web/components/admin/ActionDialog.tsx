'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FormError } from '@/components/blocks/FormError';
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
import { readableError } from '@/lib/api-error';

interface ActionDialogProps {
  /** 開啟視窗的按鈕文字 */
  trigger: string;
  title: string;
  description: React.ReactNode;
  submitLabel: string;
  destructive?: boolean;
  disabled?: boolean;
  /** 回傳完成後的提示；拋出錯誤時顯示在視窗裡 */
  onSubmit: (form: FormData) => Promise<string>;
  /** 沒有指定時顯示提示並重新讀取這一頁 */
  onDone?: (message: string) => void;
  children?: React.ReactNode;
}

/** 後台共用：按鈕開啟確認視窗，送出後重新讀取清單 */
export function ActionDialog({
  trigger,
  title,
  description,
  submitLabel,
  destructive,
  disabled,
  onSubmit,
  onDone,
  children,
}: ActionDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSending(true);
    try {
      const message = await onSubmit(form);
      setOpen(false);
      if (onDone) onDone(message);
      else {
        toast.success(message);
        startRefresh(() => router.refresh());
      }
    } catch (cause) {
      setError(cause instanceof FormProblem ? cause.message : readableError(cause));
    }
    setSending(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setError('');
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className={destructive ? 'text-destructive' : undefined}
          disabled={disabled || refreshing}
        >
          {trigger}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {children}
          <FormError message={error} />
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                取消
              </Button>
            </DialogClose>
            <Button type="submit" variant={destructive ? 'destructive' : 'default'} disabled={sending}>
              {sending && <Loader2 className="animate-spin" />} {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** 送出前就知道的問題，訊息直接顯示給使用者 */
export class FormProblem extends Error {}

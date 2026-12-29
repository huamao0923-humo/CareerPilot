import { useId } from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

/** 停用或恢復帳號的說明，欄位名稱為 note */
export function NoteField({ label, required }: { label: string; required?: boolean }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} name="note" required={required} maxLength={500} aria-describedby={`${id}-hint`} className="min-h-20" />
      <p id={`${id}-hint`} className="text-xs text-muted-foreground">
        最多 500 字，只留在操作紀錄，不會顯示給對方。
      </p>
    </div>
  );
}

export function readNote(form: FormData): string | undefined {
  return String(form.get('note') ?? '').trim() || undefined;
}

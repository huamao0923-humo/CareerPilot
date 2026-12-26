import { AlertCircle } from 'lucide-react';

/** 表單送出失敗的訊息；沒有訊息時仍保留 live region，讀屏才會在出現時念出來。 */
export function FormError({ message }: { message: string }) {
  return (
    <div role="alert">
      {message && (
        <p className="flex items-start gap-2 rounded-[var(--radius)] bg-destructive-soft p-3 text-sm font-medium text-destructive">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {message}
        </p>
      )}
    </div>
  );
}

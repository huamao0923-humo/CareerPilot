'use client';

import { Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

/** 複製本站連結給朋友；連結不含邀請人的任何資訊。path 以 / 開頭。 */
export function InviteLink({ path, label }: { path: string; label: string }) {
  const handleCopy = async () => {
    const url = window.location.origin + path;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('已複製連結', { description: '連結不含你的任何資訊，可以直接傳給朋友。' });
    } catch {
      toast.error('無法自動複製，請手動複製這個網址', { description: url, duration: 20_000 });
    }
  };

  return (
    <Button type="button" variant="outline" onClick={handleCopy}>
      <Link2 /> {label}
    </Button>
  );
}

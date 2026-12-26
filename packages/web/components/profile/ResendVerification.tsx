'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { FormError } from '@/components/blocks/FormError';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';

/** 重寄驗證信，並如實說明有沒有寄出。 */
export function ResendVerification() {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const handleClick = async () => {
    setNotice('');
    setError('');
    setSending(true);
    try {
      const { sent } = await api.resendVerification();
      if (sent) setNotice('已寄出驗證信，連結 24 小時內有效。沒收到的話，請看看垃圾信件匣。');
      else setError('目前無法寄信，驗證信沒有寄出。請晚一點再試。');
    } catch (cause) {
      setError(readableError(cause));
    }
    setSending(false);
  };

  return (
    <div>
      <Button type="button" size="sm" variant="outline" onClick={handleClick} disabled={sending}>
        {sending && <Loader2 className="animate-spin" />} 重寄驗證信
      </Button>
      <p role="status" className={notice && 'mt-3 text-sm leading-relaxed text-success'}>
        {notice}
      </p>
      <div className={error && 'mt-3'}>
        <FormError message={error} />
      </div>
    </div>
  );
}

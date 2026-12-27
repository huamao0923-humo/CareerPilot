'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { LoginMethods, LoginProvider } from '@careerpilot/shared';
import { FormError } from '@/components/blocks/FormError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { PROVIDER_NAMES } from '@/lib/oauth';

interface LoginMethodsSettingsProps {
  initial: LoginMethods;
  emailVerified: boolean;
  /** 網站目前提供的第三方登入 */
  available: LoginProvider[];
  notice?: string;
  error?: string;
}

export function LoginMethodsSettings({
  initial,
  emailVerified,
  available,
  notice: initialNotice,
  error: initialError = '',
}: LoginMethodsSettingsProps) {
  const heading = useRef<HTMLParagraphElement>(null);
  const [methods, setMethods] = useState(initial);
  const [notice, setNotice] = useState(initialNotice);
  const [error, setError] = useState(initialError);
  const [removing, setRemoving] = useState<LoginProvider | null>(null);
  const providers = (Object.keys(PROVIDER_NAMES) as LoginProvider[]).filter(
    (provider) => available.includes(provider) || initial.linked.includes(provider)
  );
  const isOnlyMethod = !methods.password && methods.linked.length === 1;

  const handleUnlink = async (provider: LoginProvider) => {
    setNotice(undefined);
    setError('');
    setRemoving(provider);
    try {
      const next = await api.unlinkLogin(provider);
      // 按下的按鈕會隨之消失，先更新畫面再移動焦點
      flushSync(() => setMethods(next));
      heading.current?.focus();
      toast.success(`已解除連結 ${PROVIDER_NAMES[provider]}`);
    } catch (cause) {
      setError(readableError(cause));
    }
    setRemoving(null);
  };

  return (
    <div id="login-methods" className="scroll-mt-24 space-y-4 p-5 text-sm">
      <p ref={heading} tabIndex={-1} className="font-semibold">
        登入方式
      </p>
      {notice && (
        <p role="status" className="rounded-[var(--radius)] bg-success-soft p-3 font-medium text-success">
          {notice}
        </p>
      )}
      <ul className="space-y-3">
        <li className="flex min-h-9 flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            Email 與密碼 <Status on={methods.password} label={methods.password ? '已設定' : '沒有密碼'} />
          </span>
          {!methods.password && (
            <Button asChild size="sm" variant="outline">
              <Link href="/forgot-password">寄信設定密碼</Link>
            </Button>
          )}
        </li>
        {providers.map((provider) => {
          const linked = methods.linked.includes(provider);
          return (
            <li key={provider} className="flex min-h-9 flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                {PROVIDER_NAMES[provider]} <Status on={linked} label={linked ? '已連結' : '未連結'} />
              </span>
              {linked ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`解除連結 ${PROVIDER_NAMES[provider]}`}
                  onClick={() => handleUnlink(provider)}
                  disabled={isOnlyMethod || removing !== null}
                >
                  {removing === provider && <Loader2 className="animate-spin" />} 解除連結
                </Button>
              ) : (
                <Button asChild size="sm" variant="outline">
                  <a href={`/api/auth/oauth/${provider}/start?link=1`} aria-label={`連結 ${PROVIDER_NAMES[provider]}`}>
                    連結
                  </a>
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {!methods.password && !emailVerified && (
        <p className="leading-relaxed text-muted-foreground">
          設定密碼前請先驗證 Email。還沒驗證就設定的話，目前連結的登入方式會全部移除，要再連結一次。
        </p>
      )}
      {isOnlyMethod && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          這是你唯一的登入方式。先設定密碼或連結另一個帳號，才能解除。
        </p>
      )}
      <FormError message={error} />
    </div>
  );
}

function Status({ on, label }: { on: boolean; label: string }) {
  return <Badge variant={on ? 'success' : 'secondary'}>{label}</Badge>;
}

import { headers } from 'next/headers';
import type { LoginProvider } from '@careerpilot/shared';
import { getPublic } from '@/lib/backend';
import { isInAppBrowser } from '@/lib/oauth';
import { buildHref } from '@/lib/search-params';
import { cn } from '@/lib/utils';

/** 按鈕的顏色與標誌依 Google 與 LINE 的品牌規範，不可改用站內配色。 */
const BUTTONS: Record<LoginProvider, { label: string; className: string; Icon: () => React.ReactElement }> = {
  google: {
    label: '使用 Google 帳戶繼續',
    className: 'border border-[#747775] bg-white text-[#1f1f1f] hover:bg-[#f8f8f8]',
    Icon: GoogleIcon,
  },
  line: {
    label: '使用 LINE 繼續',
    className: 'bg-[#06c755] text-white hover:bg-[#05b34d] active:bg-[#048b3b]',
    Icon: LineIcon,
  },
};

/** 這位訪客能用的第三方登入。讀不到清單時不顯示按鈕，仍可用 Email 登入 */
export async function getLoginProviders(): Promise<{ providers: LoginProvider[]; googleBlocked: boolean }> {
  const [requestHeaders, result] = await Promise.all([
    headers(),
    getPublic<{ providers: LoginProvider[] }>('/auth/oauth', 60).catch(() => null),
  ]);
  const all = result?.providers ?? [];
  const googleBlocked = all.includes('google') && isInAppBrowser(requestHeaders.get('user-agent'));
  return { providers: googleBlocked ? all.filter((provider) => provider !== 'google') : all, googleBlocked };
}

export async function SocialLogin({ from }: { from: string }) {
  const { providers, googleBlocked } = await getLoginProviders();
  const googleHint = googleBlocked && (
    <p className="mb-3 text-sm leading-relaxed text-muted-foreground">
      要用 Google 登入，請改用 Safari 或 Chrome 開啟本站。Google 不允許在 App 內建的瀏覽器登入。
    </p>
  );
  if (providers.length === 0) return googleHint || null;
  return (
    <div className="mb-6">
      {googleHint}
      <ul className="space-y-3">
        {providers.map((provider) => {
          const { label, className, Icon } = BUTTONS[provider];
          return (
            <li key={provider}>
              {/* 會導向外站並寫入 cookie，不能用會預先載入的 Link */}
              <a
                href={buildHref(`/api/auth/oauth/${provider}/start`, { from })}
                className={cn(
                  'flex h-11 w-full items-center justify-center gap-3 rounded-[var(--radius)] px-4 text-sm font-semibold transition outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  className
                )}
              >
                <Icon />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        第一次使用會建立帳號，即表示你同意
        <a href="/terms" className="underline underline-offset-2">
          服務條款
        </a>
        與
        <a href="/privacy" className="underline underline-offset-2">
          隱私權政策
        </a>
        。我們不會取得你的姓名與照片。
      </p>
      <div className="mt-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span aria-hidden className="h-px flex-1 bg-border" />
        或使用 Email
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5 shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function LineIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-6 shrink-0">
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}

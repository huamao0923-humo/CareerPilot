import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardList, LockKeyhole, LockKeyholeOpen } from 'lucide-react';
import type { LoginMethods, Me, MyQaPost, MySubmission, MyWorkplace as MyWorkplaceReport } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { getLoginProviders } from '@/components/blocks/SocialLogin';
import { AccountSettings } from '@/components/profile/AccountSettings';
import { LoginMethodsSettings } from '@/components/profile/LoginMethodsSettings';
import { MyQa } from '@/components/profile/MyQa';
import { MySubmissions } from '@/components/profile/MySubmissions';
import { MyWorkplace } from '@/components/profile/MyWorkplace';
import { Button } from '@/components/ui/button';
import { getForMember } from '@/lib/backend';
import { formatDate } from '@/lib/format';
import { isLoginProvider, oauthErrorMessage, PROVIDER_NAMES } from '@/lib/oauth';

export const metadata: Metadata = { title: '我的投稿與帳號', robots: { index: false } };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ oauth?: string | string[]; linked?: string | string[] }>;
}) {
  const { oauth, linked } = await searchParams;
  const [me, submissions, workplace, posts, loginMethods, { providers }] = await Promise.all([
    getForMember<Me>('/me', '/profile'),
    getForMember<MySubmission[]>('/me/submissions', '/profile'),
    getForMember<MyWorkplaceReport[]>('/me/workplace', '/profile'),
    getForMember<MyQaPost[]>('/me/qa', '/profile'),
    getForMember<LoginMethods>('/me/login-methods', '/profile'),
    getLoginProviders(),
  ]);
  if (!me || !submissions || !workplace || !posts || !loginMethods) throw new Error('讀不到帳號資料');
  const justLinked = [linked].flat()[0];

  return (
    <>
      <PageHeader
        scene="account"
        title="我的投稿與帳號"
        description="這一頁只有你自己看得到。"
        actions={
          <Button asChild variant="outline">
            <Link href="/progress">
              <ClipboardList /> 我的應徵紀錄
            </Link>
          </Button>
        }
      />
      <Container size="content" className="space-y-14 py-8 md:py-12">
        <AccessStatus me={me} />
        <MySubmissions initial={submissions} />
        <MyWorkplace initial={workplace} />
        <MyQa posts={posts} />
        <AccountSettings user={me} hasPassword={loginMethods.password}>
          <LoginMethodsSettings
            initial={loginMethods}
            emailVerified={me.emailVerified}
            available={providers}
            notice={
              isLoginProvider(justLinked) && loginMethods.linked.includes(justLinked)
                ? `已連結 ${PROVIDER_NAMES[justLinked]}，之後可以用它登入。`
                : undefined
            }
            error={oauthErrorMessage([oauth].flat()[0])}
          />
        </AccountSettings>
      </Container>
    </>
  );
}

function AccessStatus({ me: { role, accessUntil } }: { me: Me }) {
  const isModerator = role === 'MODERATOR';
  const unlocked = isModerator || (accessUntil !== null && new Date(accessUntil) > new Date());
  const Icon = unlocked ? LockKeyholeOpen : LockKeyhole;

  let title = '還沒有解鎖面試心得全文';
  if (isModerator) title = '你是審核員，可以看所有面試心得全文';
  else if (unlocked) title = `可以看面試心得全文到 ${formatDate(accessUntil!)}`;
  else if (accessUntil) title = `面試心得全文的解鎖已在 ${formatDate(accessUntil)} 到期`;

  return (
    <section aria-label="解鎖期限" className="flex gap-3 rounded-[var(--radius-lg)] border bg-card p-5">
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <div>
        <h2 className="font-semibold">{title}</h2>
        {!unlocked && (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            每篇投稿第一次通過審核，會增加 14 天；還沒到期就從原本的期限往後加。
          </p>
        )}
      </div>
    </section>
  );
}

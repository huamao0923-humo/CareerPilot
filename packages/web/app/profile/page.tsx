import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardList, LockKeyhole, LockKeyholeOpen } from 'lucide-react';
import type {
  LoginMethods,
  Me,
  MyProfile,
  MyQaPost,
  MySubmission,
  MyWorkplace as MyWorkplaceReport,
  RoleItem,
} from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { getLoginProviders } from '@/components/blocks/SocialLogin';
import { AccountSettings } from '@/components/profile/AccountSettings';
import { Experiences } from '@/components/profile/Experiences';
import { IdentityForm } from '@/components/profile/IdentityForm';
import { LoginMethodsSettings } from '@/components/profile/LoginMethodsSettings';
import { MyQa } from '@/components/profile/MyQa';
import { MySubmissions } from '@/components/profile/MySubmissions';
import { MyWorkplace } from '@/components/profile/MyWorkplace';
import { Button } from '@/components/ui/button';
import { getForMember, getPublic } from '@/lib/backend';
import { formatDate } from '@/lib/format';
import { CITY_NAMES } from '@/lib/maps';
import { isLoginProvider, oauthErrorMessage, PROVIDER_NAMES } from '@/lib/oauth';
import { taipeiDate } from '@/lib/progress';
import { buildHref, choiceParam, type SearchParams } from '@/lib/search-params';
import { isStaff, ROLE_LABEL } from '@/lib/staff';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: '我的投稿與帳號', robots: { index: false } };

const TABS = [
  { tab: undefined, label: '個人資料' },
  { tab: 'records', label: '投稿紀錄' },
] as const;

export default async function ProfilePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const current = choiceParam(params.tab, ['records']);
  const returnTo = buildHref('/profile', { tab: current });
  const me = await getForMember<Me>('/me', returnTo);
  if (!me) throw new Error('讀不到帳號資料');

  return (
    <>
      <PageHeader
        scene="account"
        size="wide"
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
      <nav aria-label="個人頁面分頁" className="border-b bg-card">
        <Container size="wide" className="flex gap-1">
          {TABS.map(({ tab, label }) => (
            <Link
              key={label}
              href={buildHref('/profile', { tab })}
              scroll={false}
              aria-current={tab === current ? 'page' : undefined}
              className={cn(
                'border-b-[3px] px-5 py-3 text-sm font-semibold transition-colors',
                tab === current
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              {label}
            </Link>
          ))}
        </Container>
      </nav>
      <Container size="wide" className="space-y-14 py-8 md:py-12">
        {current === 'records' ? (
          <RecordsTab me={me} returnTo={returnTo} />
        ) : (
          <ProfileTab me={me} returnTo={returnTo} oauth={params.oauth} linked={params.linked} />
        )}
      </Container>
    </>
  );
}

interface TabProps {
  me: Me;
  returnTo: string;
}

async function RecordsTab({ me, returnTo }: TabProps) {
  const [submissions, workplace, posts] = await Promise.all([
    getForMember<MySubmission[]>('/me/submissions', returnTo),
    getForMember<MyWorkplaceReport[]>('/me/workplace', returnTo),
    getForMember<MyQaPost[]>('/me/qa', returnTo),
  ]);
  if (!submissions || !workplace || !posts) throw new Error('讀不到投稿紀錄');

  return (
    <>
      <AccessStatus me={me} />
      <MySubmissions initial={submissions} />
      <MyWorkplace initial={workplace} />
      <MyQa posts={posts} />
    </>
  );
}

type Param = string | string[] | undefined;

async function ProfileTab({ me, returnTo, oauth, linked }: TabProps & { oauth: Param; linked: Param }) {
  const [profile, roles, loginMethods, { providers }] = await Promise.all([
    getForMember<MyProfile>('/me/profile', returnTo),
    getPublic<RoleItem[]>('/roles'),
    getForMember<LoginMethods>('/me/login-methods', returnTo),
    getLoginProviders(),
  ]);
  if (!profile || !roles || !loginMethods) throw new Error('讀不到個人資料');
  const justLinked = [linked].flat()[0];

  return (
    <>
      <IdentityForm user={me} profile={profile} roles={roles} cities={[...CITY_NAMES, '海外']} />
      <Experiences initial={profile.experiences} thisMonth={taipeiDate(new Date()).slice(0, 7)} />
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
    </>
  );
}

function AccessStatus({ me }: { me: Me }) {
  const { accessUntil } = me;
  const staff = isStaff(me);
  const unlocked = staff || (accessUntil !== null && new Date(accessUntil) > new Date());
  const Icon = unlocked ? LockKeyholeOpen : LockKeyhole;

  let title = '還沒有解鎖面試心得全文';
  if (staff) title = `你是${ROLE_LABEL[me.role]}，可以看所有面試心得全文`;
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

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, BookOpen, Compass, Globe, ShieldCheck, User } from 'lucide-react';
import type { CompanyListItem, InterviewListItem, Paginated } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { companyHref } from '@/lib/halls';
import { buildHref } from '@/lib/search-params';

export const metadata: Metadata = { title: '測試入口', robots: { index: false } };

/** 本機測試用的總入口；正式環境不存在這一頁。 */
export default async function DevPage() {
  if (process.env.NODE_ENV !== 'development') notFound();

  const companies = await getForVisitor<Paginated<CompanyListItem>>(buildHref('/companies', { q: '測試公司' }));
  const interviews = await getForVisitor<Paginated<InterviewListItem>>(buildHref('/interviews', { q: '測試公司' }));
  const guided = await getForVisitor<Paginated<CompanyListItem>>(buildHref('/companies', { q: '2330' }));
  const [interview] = interviews?.data ?? [];

  const sections = [
    {
      title: '新功能',
      Icon: Compass,
      links: [
        { href: '/salary/map', label: '薪資地圖', note: '縣市、年齡、歷年趨勢' },
        { href: '/salary/map#rank', label: '薪資落點', note: '輸入年薪看全國位置' },
        { href: buildHref('/salary/map', { city: '台中市', age: '30-39' }), label: '薪資地圖：台中市 30–39 歲' },
        { href: '/jobs', label: '職缺地圖', note: '全台 22 縣市' },
        { href: buildHref('/jobs', { city: '桃園市' }), label: '職缺地圖：桃園市各區' },
        { href: buildHref('/jobs', { q: '工程師' }), label: '職缺地圖：搜尋「工程師」' },
        { href: '/interview/roles', label: '職稱面試準備', note: '編輯內容' },
        ...(guided?.data ?? []).slice(0, 1).map(({ id, shortName, name }) => ({
          href: companyHref(id),
          label: `公司導覽與部門：${shortName ?? name}`,
          note: '編輯內容',
        })),
      ],
    },
    {
      title: '公開頁面',
      Icon: Globe,
      links: [
        { href: '/', label: '首頁' },
        { href: '/interview', label: '面試館' },
        ...(interview ? [{ href: `/interview/${interview.publicId}`, label: '面試心得內頁', note: '測試資料' }] : []),
        { href: '/salary', label: '薪資館' },
        { href: '/salary/roles', label: '職稱薪資' },
        { href: '/salary/offer', label: 'Offer 比較' },
        { href: '/companies', label: '公司搜尋' },
        ...(companies?.data ?? []).map(({ id, name }) => ({
          href: companyHref(id),
          label: `公司頁：${name}`,
          note: '虛構公司',
        })),
      ],
    },
    {
      title: '需要登入',
      Icon: ShieldCheck,
      links: [
        { href: '/share', label: '投稿表單' },
        { href: '/profile', label: '我的投稿與帳號', note: '個人資料；投稿紀錄分頁含審核中、已退回的投稿' },
        { href: '/admin', label: '後台', note: '用管理員登入' },
        { href: '/login', label: '登入頁' },
        { href: '/register', label: '註冊頁' },
      ],
    },
    {
      title: '規範',
      Icon: BookOpen,
      links: [
        { href: '/guidelines', label: '投稿與檢舉規範' },
        { href: '/terms', label: '服務條款' },
        { href: '/privacy', label: '隱私權政策' },
      ],
    },
  ];

  return (
    <>
      <PageHeader
        scene="dev"
        label="職場天眼"
        title="測試入口"
        description="只有本機看得到。測試帳號與「測試公司」的內容都是假資料，編輯內容尚未經人工審核。"
      >
        {/* 換身分要整頁重新載入，導覽列才會更新，所以用一般表單 */}
        <form action="/dev/login" method="post" className="flex flex-wrap gap-3 [&>button]:rounded-full max-[389px]:[&>button]:w-full">
          <Button name="as" value="member">
            <User /> 以測試會員登入
          </Button>
          <Button name="as" value="moderator" variant="outline">
            <ShieldCheck /> 以測試管理員登入
          </Button>
        </form>
      </PageHeader>
      <Container className="grid gap-6 py-8 md:grid-cols-2 md:py-12">
        {sections.map(({ title, links, Icon }) => (
          <section key={title} className="rounded-[var(--radius-lg)] border bg-card p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-3 text-xl font-extrabold">
              <span className="rounded-xl bg-accent p-2.5 text-primary">
                <Icon aria-hidden className="size-5" />
              </span>
              {title}
            </h2>
            <ul className="mt-3 divide-y">
              {links.map(({ href, label, note }: { href: string; label: string; note?: string }) => (
                <li key={href}>
                  <Link href={href} className="group flex items-center gap-3 py-3 hover:text-primary">
                    <span className="flex-1 font-semibold">{label}</span>
                    {note && <span className="max-w-[46%] text-right text-xs text-muted-foreground">{note}</span>}
                    <ArrowUpRight aria-hidden className="size-4 shrink-0 text-primary/60 group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </>
  );
}

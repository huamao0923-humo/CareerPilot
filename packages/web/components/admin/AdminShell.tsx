'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  ExternalLink,
  FileText,
  Flag,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  MessageCircleQuestion,
  Newspaper,
  Users,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import type { AdminOverview, AdminQueue, Me } from '@careerpilot/shared';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/components/providers/AuthProvider';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { isAdmin, ROLE_LABEL } from '@/lib/staff';
import { cn } from '@/lib/utils';

interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  queue?: AdminQueue;
}

const REVIEW: NavItem[] = [
  { href: '/admin/submissions', label: '投稿', Icon: FileText, queue: 'submissions' },
  { href: '/admin/reports', label: '檢舉', Icon: Flag, queue: 'reports' },
  { href: '/admin/qa', label: '職稱問答', Icon: MessageCircleQuestion, queue: 'qa' },
  { href: '/admin/progress', label: '進度回報', Icon: ListChecks, queue: 'progress' },
  { href: '/admin/workplace', label: '工作體驗', Icon: UsersRound, queue: 'workplace' },
  { href: '/admin/editorial', label: '編輯內容', Icon: Newspaper, queue: 'editorial' },
];

const MANAGE: NavItem[] = [
  { href: '/admin/companies', label: '公司', Icon: Building2, queue: 'companies' },
  { href: '/admin/members', label: '會員', Icon: Users },
  { href: '/admin/logs', label: '操作紀錄', Icon: History },
];

interface AdminShellProps {
  me: Me;
  pending: AdminOverview['pending'];
  children: React.ReactNode;
}

export function AdminShell({ me, pending, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const sidebar = <Sidebar me={me} pending={pending} onNavigate={() => setOpen(false)} />;

  return (
    <div data-admin className="flex flex-1 flex-col lg:flex-row">
      <aside className="on-dark sticky top-0 hidden h-dvh w-60 shrink-0 bg-brand-navy lg:block">{sidebar}</aside>

      <header className="on-dark sticky top-0 z-40 flex h-14 items-center justify-between bg-brand-navy px-4 lg:hidden">
        <Link href="/admin" aria-label="後台總覽">
          <Logo />
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className="flex size-10 items-center justify-center rounded-[var(--radius-sm)] hover:bg-white/10" aria-label="開啟後台選單">
            <Menu aria-hidden className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="on-dark w-64 border-0 bg-brand-navy">
            <SheetHeader className="sr-only">
              <SheetTitle>後台選單</SheetTitle>
              <SheetDescription>切換審核與管理頁面</SheetDescription>
            </SheetHeader>
            {sidebar}
          </SheetContent>
        </Sheet>
      </header>

      <main id="main" tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

function Sidebar({ me, pending, onNavigate }: Omit<AdminShellProps, 'children'> & { onNavigate: () => void }) {
  const { logout } = useAuth();
  const item = (nav: NavItem) => (
    <SidebarLink key={nav.href} {...nav} count={nav.queue && pending[nav.queue]} onNavigate={onNavigate} />
  );

  return (
    <div className="flex h-full flex-col overflow-y-auto px-3 py-5 text-sm">
      <Link href="/admin" onClick={onNavigate} className="px-3" aria-label="後台總覽">
        <Logo />
      </Link>
      <nav aria-label="後台" className="mt-6 space-y-6">
        <ul>{item({ href: '/admin', label: '總覽', Icon: LayoutDashboard })}</ul>
        <NavGroup title="審核">{REVIEW.map(item)}</NavGroup>
        {isAdmin(me) && <NavGroup title="管理">{MANAGE.map(item)}</NavGroup>}
      </nav>
      <div className="mt-auto space-y-1 border-t border-white/15 pt-4">
        <p className="px-3 pb-2">
          <span className="block truncate font-semibold">{me.nickname}</span>
          <span className="text-xs text-white/70">{ROLE_LABEL[me.role]}</span>
        </p>
        <Link href="/" className={linkClass}>
          <ExternalLink aria-hidden className="size-4" /> 回到網站
        </Link>
        <button
          type="button"
          onClick={() => logout().catch(() => toast.error('登出失敗，請稍後再試'))}
          className={cn(linkClass, 'w-full')}
        >
          <LogOut aria-hidden className="size-4" /> 登出
        </button>
      </div>
    </div>
  );
}

const linkClass =
  'flex min-h-10 items-center gap-3 rounded-[var(--radius-sm)] px-3 font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/15 aria-[current=page]:font-semibold aria-[current=page]:text-white';

function NavGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="px-3 pb-1.5 text-xs font-semibold text-white/60">{title}</p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

function SidebarLink({ href, label, Icon, count, onNavigate }: NavItem & { count?: number; onNavigate: () => void }) {
  const pathname = usePathname();
  // 會員的內容頁在 /admin/members/<id>，選單仍停在「會員」
  const active = pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`));
  return (
    <li>
      <Link href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined} className={linkClass}>
        <Icon aria-hidden className="size-4" />
        <span className="flex-1">{label}</span>
        {!!count && (
          <span className="rounded-full bg-brand-light px-2 py-0.5 text-xs font-bold tabular-nums text-brand-navy">
            <span className="sr-only">待處理 </span>
            {count}
          </span>
        )}
      </Link>
    </li>
  );
}

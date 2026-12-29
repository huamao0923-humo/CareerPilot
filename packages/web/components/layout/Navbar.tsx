'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChartColumn, BriefcaseBusiness, ChevronDown, ClipboardList, House, LogOut, MapPinned, Menu, MessagesSquare, PenLine, Scale, Search, ShieldCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/components/providers/AuthProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { HALLS, type Hall } from '@/lib/halls';
import { SITE_NAME } from '@/lib/site';
import { isStaff } from '@/lib/staff';
import { cn } from '@/lib/utils';

const HALL_KEYS: Hall[] = ['interview', 'salary'];

const LINKS = [
  { href: '/', label: '首頁', Icon: House },
  { ...HALLS.interview, label: HALLS.interview.name, Icon: MessagesSquare },
  { ...HALLS.salary, label: HALLS.salary.name, Icon: ChartColumn },
  { href: '/companies', label: '公司搜尋', Icon: Search },
  { href: '/salary/offer', label: 'Offer 比較', Icon: Scale },
  // 手機底部只放得下五格，這兩項在手機上由選單進入
  { href: '/jobs', label: '職缺地圖', Icon: BriefcaseBusiness, desktopOnly: true },
  { href: '/salary/map', label: '薪資地圖', Icon: MapPinned, desktopOnly: true },
];

const isUnder = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const hall = HALL_KEYS.find((key) => isUnder(pathname, HALLS[key].href));
  const shareHref = hall ? `/share?from=${hall}` : '/share';

  const handleLogout = () => {
    logout().catch(() => toast.error('登出失敗，請稍後再試'));
  };

  const active = LINKS.find(({ href }) => href === pathname) ??
    LINKS.find(({ href }) => isUnder(pathname, href));

  // 只在桌機列出的頁面，手機上標示它所屬的入口
  const parent = active?.desktopOnly
    ? LINKS.find(({ href, desktopOnly }) => !desktopOnly && isUnder(pathname, href))
    : undefined;

  return (
    <header className="pilot-nav sticky top-0 z-50 border-b">
      {/* 毛玻璃獨立一層：backdrop-filter 放在 header 上，手機底部的 fixed 導覽會跑位 */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-white/95 backdrop-blur-lg backdrop-saturate-150" />
      <div className="mx-auto flex h-16 max-w-[96rem] items-center gap-2 px-4 sm:px-6 lg:h-[72px] lg:gap-6 lg:px-8 xl:gap-12">
        <Link href="/" className="shrink-0 text-brand-navy 2xl:[zoom:1.15]" aria-label={`${SITE_NAME} CareerPilot 首頁`}>
          <Logo />
        </Link>

        <nav aria-label="主要入口" className="fixed inset-x-0 bottom-0 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_#143b7210] lg:static lg:flex lg:h-full lg:gap-4 xl:gap-7 2xl:gap-9 lg:border-0 lg:bg-transparent lg:pb-0 lg:shadow-none">
          {LINKS.map(({ href, label, Icon, desktopOnly }) => (
            <Link
              key={href}
              href={href}
              aria-current={active?.href === href ? 'page' : parent?.href === href ? 'true' : undefined}
              className={cn(
                'min-h-15 flex-col items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap transition-colors lg:border-b-[3px] lg:pt-[3px] lg:flex-row lg:gap-1.5 lg:text-[15px] xl:text-[17px] 2xl:gap-2 2xl:text-lg',
                desktopOnly ? 'hidden lg:flex' : 'flex',
                parent?.href === href && 'max-lg:text-primary',
                active?.href === href ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-primary'
              )}
            >
              <Icon aria-hidden className="size-5 lg:size-[17px] xl:size-[19px] 2xl:size-5" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <Button asChild size="sm" className="h-10 rounded-full px-4 max-[360px]:px-3 lg:px-5 xl:text-base 2xl:h-11 2xl:px-6">
              <Link href={shareHref}>
                <PenLine className="max-[400px]:hidden" /> 分享經驗
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="h-10 px-2 max-[360px]:px-1 lg:px-4 xl:text-base 2xl:h-11">
                <Link href="/login">登入</Link>
              </Button>
              <Button asChild size="sm" className="h-10 rounded-full px-4 max-[360px]:px-3 lg:px-5 xl:text-base 2xl:h-11 2xl:px-6">
                <Link href="/register" className="gap-0">
                  <span className="max-[360px]:hidden">免費</span>註冊
                </Link>
              </Button>
            </>
          )}

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="帳號選單"
                  className="hidden items-center gap-1.5 rounded-full p-1 transition-colors hover:bg-muted lg:flex"
                >
                  <Avatar className="size-8 2xl:size-9">
                    <AvatarFallback>{Array.from(user.nickname)[0]}</AvatarFallback>
                  </Avatar>
                  <ChevronDown className="size-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <p className="truncate px-3 py-2 text-sm font-semibold">{user.nickname}</p>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/progress">
                    <ClipboardList /> 我的應徵紀錄
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User /> 我的投稿與帳號
                  </Link>
                </DropdownMenuItem>
                {isStaff(user) && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <ShieldCheck /> 後台
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={handleLogout}>
                  <LogOut /> 登出
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <MobileMenu shareHref={shareHref} onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ shareHref, onLogout }: { shareHref: string; onLogout: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    ...LINKS,
    { href: '/progress', label: '我的應徵紀錄' },
    ...(process.env.NODE_ENV === 'development' ? [{ href: '/dev', label: '測試入口' }] : []),
    ...(user ? [{ href: '/profile', label: '我的投稿與帳號' }] : []),
    ...(isStaff(user) ? [{ href: '/admin', label: '後台' }] : []),
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="開啟選單">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-72 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>選單</SheetTitle>
          <SheetDescription>{user ? user.nickname : SITE_NAME}</SheetDescription>
        </SheetHeader>
        <nav aria-label="選單" className="flex flex-col px-3">
          {links.map(({ href, label }) => (
            <SheetClose key={href} asChild>
              <Link
                href={href}
                className="rounded-[var(--radius)] px-3 py-3 text-base font-medium transition-colors hover:bg-muted"
              >
                {label}
              </Link>
            </SheetClose>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-6 pb-6">
          <SheetClose asChild>
            <Button asChild>
              {user ? (
                <Link href={shareHref}><PenLine /> 分享經驗</Link>
              ) : (
                <Link href="/register">使用 Email 註冊</Link>
              )}
            </Button>
          </SheetClose>
          {user && (
            <Button variant="outline" onClick={onLogout}>
              登出
            </Button>
          )}
          {user === null && (
            <SheetClose asChild>
              <Button asChild variant="outline">
                <Link href="/login">會員登入</Link>
              </Button>
            </SheetClose>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

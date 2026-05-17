'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { Logo } from '@/components/brand/Logo';
import {
  ILogIn,
  INews,
  IBuilding,
  ITrending,
  ICompass,
  IPlus,
  IMessage,
  IUsers,
  IArrow,
  IChevronDown,
} from '@/components/brand/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

type NavLink = {
  href: string;
  label: string;
  en: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

const NAV_LINKS: NavLink[] = [
  { href: '/latest-news', label: '最新情報', en: 'Pulse', icon: INews },
  { href: '/companies', label: '公司檢索', en: 'Companies', icon: IBuilding },
  { href: '/salary-rank', label: '數據透視', en: 'Insights', icon: ITrending },
  { href: '/strategy', label: '求職策略', en: 'Strategy', icon: ICompass },
];

export default function NavbarClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-40 frost-nav border-b border-navy-950/10">
      <div className="max-w-[1320px] mx-auto h-[72px] px-5 md:px-8 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" aria-label="Career Scope 職涯系統" className="shrink-0">
          <Logo size={34} />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'relative px-4 h-10 inline-flex items-center text-[14.5px] font-semibold rounded-lg transition-colors',
                isActive(l.href)
                  ? 'text-career nav-active'
                  : 'text-navy-950/70 hover:text-navy-950 hover:bg-navy-950/5',
              )}
            >
              <span className="font-tc">{l.label}</span>
            </Link>
          ))}
          <span className="mx-2 h-5 w-px bg-navy-950/10" />
          <a
            href="#"
            className="px-3 h-10 inline-flex items-center text-[13px] text-navy-950/50 hover:text-navy-950 font-medium"
          >
            <span className="font-tc">企業客戶</span>
          </a>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={() => router.push('/create-post')}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 h-10 rounded-lg text-career hover:bg-career/10 font-semibold text-[13.5px]"
              >
                <IPlus size={15} />
                <span className="font-tc">分享情報</span>
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full p-1 pr-3 hover:bg-navy-950/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-career"
                  >
                    <Avatar className="size-9 border-2 border-white shadow-sm">
                      <AvatarFallback className="bg-career text-white font-bold">
                        {user?.nickname?.charAt(0).toUpperCase() ?? 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:inline text-sm font-semibold text-navy-950 font-tc">
                      {user?.nickname}
                    </span>
                    <IChevronDown size={14} className="hidden md:inline text-navy-950/40" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-tc">已登入帳號</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => router.push('/profile')}>
                    <IUsers size={15} />
                    <span className="font-tc">個人檔案</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/create-post')}>
                    <IMessage size={15} />
                    <span className="font-tc">分享情報</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => logout()}>
                    <IArrow size={15} />
                    <span className="font-tc">登出</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-lg text-navy-950/80 hover:bg-navy-950/5 font-semibold text-[14px]"
              >
                <ILogIn size={15} />
                <span className="font-tc">登入</span>
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 px-5 h-10 rounded-lg bg-career text-white hover:bg-career-500 font-semibold text-[14px] shadow-sm shadow-career/30"
              >
                <span className="font-tc">免費註冊</span>
              </Link>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="開啟選單"
                className="lg:hidden inline-flex size-10 items-center justify-center rounded-lg text-navy-950 hover:bg-navy-950/5"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]">
              <SheetHeader>
                <SheetTitle className="font-tc">選單</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4 pt-2">
                {NAV_LINKS.map(({ href, label, icon: Icon }) => (
                  <SheetClose key={href} asChild>
                    <Link
                      href={href}
                      className={cn(
                        'flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition-colors',
                        isActive(href)
                          ? 'bg-career/10 text-career'
                          : 'text-navy-950 hover:bg-navy-950/5',
                      )}
                    >
                      <Icon size={16} />
                      <span className="font-tc">{label}</span>
                    </Link>
                  </SheetClose>
                ))}
                <div className="my-3 h-px bg-navy-950/10" />
                {isLoggedIn ? (
                  <SheetClose asChild>
                    <Link
                      href="/create-post"
                      className="flex items-center gap-3 rounded-lg bg-career px-4 py-3 text-sm font-bold text-white shadow-glow"
                    >
                      <IPlus size={16} />
                      <span className="font-tc">分享情報</span>
                    </Link>
                  </SheetClose>
                ) : (
                  <div className="flex flex-col gap-2">
                    <SheetClose asChild>
                      <Link
                        href="/login"
                        className="flex items-center justify-center gap-2 rounded-lg border border-navy-950/15 px-4 py-3 text-sm font-semibold text-navy-950"
                      >
                        <span className="font-tc">登入</span>
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/register"
                        className="flex items-center justify-center gap-2 rounded-lg bg-career px-4 py-3 text-sm font-bold text-white"
                      >
                        <span className="font-tc">免費註冊</span>
                      </Link>
                    </SheetClose>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

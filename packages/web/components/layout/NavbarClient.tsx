'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  PenLine,
  LogOut,
  User,
  Coins,
  Newspaper,
  Building2,
  TrendingUp,
  Compass,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type NavLink = {
  href: string;
  label: string;
  icon: typeof Newspaper;
  badge?: string;
};

const NAV_LINKS: NavLink[] = [
  { href: '/latest-news', label: '最新情報', icon: Newspaper },
  { href: '/companies', label: '公司檢索', icon: Building2 },
  { href: '/salary-rank', label: '數據透視', icon: TrendingUp },
  { href: '/strategy', label: '求職策略', icon: Compass, badge: 'HOT' },
];

export default function NavbarClient({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-border/50 bg-card/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo + 桌機導覽 */}
        <div className="flex items-center gap-8">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-[var(--radius)] bg-gradient-cta font-extrabold text-white shadow-glow-primary transition-transform group-hover:scale-105">
              職
            </div>
            <span className="hidden text-lg font-extrabold tracking-tight text-foreground transition-colors group-hover:text-primary sm:inline md:text-xl">
              台灣職人攻略網
            </span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map(({ href, label, badge }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'relative rounded-[var(--radius)] px-4 py-2 text-sm font-semibold tracking-wide transition-colors',
                  isActive(href)
                    ? 'text-primary bg-primary/10'
                    : 'text-foreground/70 hover:bg-muted hover:text-foreground'
                )}
              >
                {label}
                {badge && (
                  <Badge variant="hot" className="ml-1.5 px-1.5 py-0 text-[9px]">
                    {badge}
                  </Badge>
                )}
              </Link>
            ))}
          </div>
        </div>

        {/* 右側功能 */}
        <div className="flex items-center gap-2">
          <Button
            onClick={() => router.push('/create-post')}
            variant="gradient"
            size="sm"
            className="hidden sm:inline-flex"
          >
            <PenLine className="size-4" />
            分享情報
          </Button>

          {isLoggedIn ? (
            <>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href="/profile"
                    className="hidden items-center gap-1.5 rounded-full border border-amber-brand/30 bg-amber-brand/10 px-3 py-1.5 text-amber-brand transition-colors hover:bg-amber-brand/15 md:inline-flex"
                  >
                    <Coins className="size-4" />
                    <span className="text-sm font-bold">{user?.t_coins ?? '...'}</span>
                  </Link>
                </TooltipTrigger>
                <TooltipContent>T-Coins · 你的貢獻值</TooltipContent>
              </Tooltip>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full p-1 pr-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Avatar className="size-9 border-2 border-card">
                      <AvatarFallback>
                        {user?.nickname?.charAt(0).toUpperCase() ?? 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden text-sm font-semibold text-foreground md:inline">
                      {user?.nickname}
                    </span>
                    <ChevronDown className="hidden size-4 text-muted-foreground md:inline" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>已登入帳號</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => router.push('/profile')}>
                    <User className="size-4" />
                    個人檔案
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/profile')} className="md:hidden">
                    <Coins className="size-4 text-amber-brand" />
                    T-Coins · {user?.t_coins ?? '...'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/create-post')}>
                    <PenLine className="size-4" />
                    分享情報
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={() => logout()}>
                    <LogOut className="size-4" />
                    登出
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">登入</Link>
              </Button>
              <Button asChild variant="default" size="sm">
                <Link href="/register">免費註冊</Link>
              </Button>
            </div>
          )}

          {/* 行動裝置漢堡選單 */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="開啟選單">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px]">
              <SheetHeader>
                <SheetTitle>選單</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {NAV_LINKS.map(({ href, label, icon: Icon, badge }) => (
                  <SheetClose key={href} asChild>
                    <Link
                      href={href}
                      className={cn(
                        'flex items-center justify-between rounded-[var(--radius)] px-4 py-3 text-sm font-semibold transition-colors',
                        isActive(href)
                          ? 'bg-primary/10 text-primary'
                          : 'text-foreground hover:bg-muted'
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="size-4" />
                        {label}
                      </span>
                      {badge && <Badge variant="hot" className="text-[9px]">{badge}</Badge>}
                    </Link>
                  </SheetClose>
                ))}
                <div className="my-3 h-px bg-border" />
                <SheetClose asChild>
                  <Link
                    href="/create-post"
                    className="flex items-center gap-2.5 rounded-[var(--radius)] bg-gradient-cta px-4 py-3 text-sm font-bold text-white shadow-glow-primary"
                  >
                    <PenLine className="size-4" />
                    分享情報
                  </Link>
                </SheetClose>
                {!isLoggedIn && (
                  <div className="mt-2 flex flex-col gap-2">
                    <SheetClose asChild>
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/login">登入</Link>
                      </Button>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button asChild variant="default" className="w-full">
                        <Link href="/register">免費註冊</Link>
                      </Button>
                    </SheetClose>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}

import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/session';

/** 本機開發時自動登入，不必輸入帳密；正式建置沒有 /dev/login 這條路由，也不會走到這裡 */
const AUTO_LOGIN = process.env.NODE_ENV === 'development' && process.env.DEV_AUTO_LOGIN === '1';

/** 只擋掉明顯未登入的人；登入是否有效、是不是審核員，一律由後端判斷。 */
export function middleware(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;
  const loggedIn = request.cookies.has(SESSION_COOKIE);
  if (pathname === '/login') {
    // 已登入又帶著 from 來，代表登入已失效；沒帶 from 就是想看登入頁本身
    if (!AUTO_LOGIN || (loggedIn && !searchParams.has('from'))) return NextResponse.next();
  } else if (loggedIn) return NextResponse.next();
  const login = new URL(AUTO_LOGIN ? '/dev/login' : '/login', request.url);
  login.searchParams.set('from', pathname === '/login' ? (searchParams.get('from') ?? '/') : pathname + search);
  // redirect 會把 127.0.0.1 換成 localhost，cookie 就對不上；自動登入改用 rewrite，留在原本的主機
  return AUTO_LOGIN ? NextResponse.rewrite(login) : NextResponse.redirect(login);
}

export const config = {
  matcher: ['/login', '/share/:path*', '/progress/:path*', '/workplace/:path*', '/profile/:path*', '/admin/:path*'],
};

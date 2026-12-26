import { NextResponse, type NextRequest } from 'next/server';
import { errorResponse, isSameOrigin } from '@/lib/route-helpers';
import { clearSessionCookie } from '@/lib/session';

export function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return errorResponse(403, '不接受來自其他網站的請求');
  const response = new NextResponse(null, { status: 204 });
  clearSessionCookie(response);
  return response;
}

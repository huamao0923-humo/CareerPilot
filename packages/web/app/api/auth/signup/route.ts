import { NextRequest, NextResponse } from 'next/server';
import { setSessionCookie } from '@/lib/auth';

const BACKEND = process.env.BACKEND_INTERNAL_URL || 'http://localhost:3001';

export async function POST(request: NextRequest) {
  const body = await request.json();

  const res = await fetch(`${BACKEND}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) return NextResponse.json(data, { status: res.status });

  const token: string = data.accessToken ?? data.access_token;
  const response = NextResponse.json({ user: data.user ?? data }, { status: 201 });
  if (token) setSessionCookie(response, token);
  return response;
}

import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth';

export async function DELETE() {
  const response = NextResponse.json({ ok: true }, { status: 200 });
  clearSessionCookie(response);
  return response;
}

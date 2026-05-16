import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_INTERNAL_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  const qs = request.nextUrl.searchParams.toString();
  const res = await fetch(`${BACKEND}/stats/career-transitions?${qs}`, {
    next: { revalidate: 600 },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

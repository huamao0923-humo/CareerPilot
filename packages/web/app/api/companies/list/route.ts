import { NextRequest, NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_INTERNAL_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const res = await fetch(`${BACKEND}/companies/list?${searchParams.toString()}`, {
    next: { revalidate: 0 },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

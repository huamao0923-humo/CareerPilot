import { NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_INTERNAL_URL || 'http://localhost:3001';

export async function GET() {
  const res = await fetch(`${BACKEND}/stats/industry-salary`, { next: { revalidate: 600 } });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

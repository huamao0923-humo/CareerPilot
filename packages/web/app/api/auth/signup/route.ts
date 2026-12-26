import type { NextRequest } from 'next/server';
import { authenticate } from '@/lib/route-helpers';

export function POST(request: NextRequest) {
  return authenticate(request, '/auth/signup');
}

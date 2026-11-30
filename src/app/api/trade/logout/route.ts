import { NextResponse } from 'next/server';
import { endTrade } from '@/lib/auth';

export async function POST(req: Request) {
  endTrade();
  return NextResponse.redirect(new URL('/', req.url), 303);
}

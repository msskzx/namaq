import { NextResponse } from 'next/server';
import { createContentSync } from '@shared/quran/contentSync';

export const dynamic = 'force-dynamic';

const answer = createContentSync({ id: process.env.QF_CLIENT_ID, secret: process.env.QF_CLIENT_SECRET, env: process.env.QF_ENV });

export async function GET(request: Request) {
  const { status, body } = await answer(new URL(request.url).searchParams);
  if (status >= 500) console.error('listen-sync', body);
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

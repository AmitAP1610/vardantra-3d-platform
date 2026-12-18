import { NextRequest, NextResponse } from 'next/server';
import { waitlistSchema } from '@/lib/security/validators';
import { checkRateLimit } from '@/lib/security/ratelimit';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const { success } = await checkRateLimit(`waitlist:${ip}`);
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid waitlist payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const waitlistId = `wl_${crypto.randomUUID().slice(0, 8)}`;
  return NextResponse.json({ waitlistId, status: 'queued', data: parsed.data }, { status: 201 });
}

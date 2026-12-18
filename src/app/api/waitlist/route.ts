import { NextRequest, NextResponse } from 'next/server';
import { waitlistSchema } from '@/lib/security/validators';
import { checkRateLimit } from '@/lib/security/ratelimit';
import { createAdminClient } from '@/lib/supabase/admin';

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

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('waitlist_entries')
    .insert({
      tenant_id: parsed.data.tenantId,
      customer_name: parsed.data.customerName,
      customer_phone: parsed.data.customerPhone,
      party_size: parsed.data.partySize,
      estimated_wait_min: 15,
      status: 'waiting',
    })
    .select('id')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Failed to join waitlist' }, { status: 500 });
  }

  return NextResponse.json({ waitlistId: data.id, status: 'waiting' }, { status: 201 });
}

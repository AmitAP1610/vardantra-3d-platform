import { NextRequest, NextResponse } from 'next/server';
import { bookingSchema } from '@/lib/security/validators';
import { checkRateLimit } from '@/lib/security/ratelimit';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const { success } = await checkRateLimit(`booking:${ip}`);
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid booking payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('bookings_orders')
    .insert({
      tenant_id: parsed.data.tenantId,
      unit_id: parsed.data.unitId,
      customer_name: parsed.data.customerName,
      customer_phone: parsed.data.customerPhone,
      customer_email: parsed.data.customerEmail || null,
      booking_date: parsed.data.bookingDate ?? new Date().toISOString().slice(0, 10),
      time_slot: parsed.data.timeSlot ?? null,
      party_size: parsed.data.partySize,
      pre_order_items: parsed.data.preOrderItems,
      amount_paise: 0,
      currency: 'INR',
      booking_status: 'confirmed',
      payment_status: 'unpaid',
    })
    .select('id')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }

  return NextResponse.json({ bookingId: data.id, status: 'confirmed' }, { status: 201 });
}

import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { checkoutSchema } from '@/lib/security/validators';
import { checkRateLimit } from '@/lib/security/ratelimit';
import { createAdminClient } from '@/lib/supabase/admin';
import { VARDANTRA_BRAND } from '@/lib/brand';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid checkout payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const ip = request.headers.get('x-forwarded-for') ?? '127.0.0.1';
  const { success } = await checkRateLimit(`checkout:${ip}:${parsed.data.tenantId}`);
  if (!success) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: 'Razorpay credentials not configured' }, { status: 503 });
  }

  const admin = createAdminClient();
  const { data: unit, error: unitError } = await admin
    .from('units_3d')
    .select('id, deposit_paise, specs')
    .eq('id', parsed.data.unitId)
    .eq('tenant_id', parsed.data.tenantId)
    .single();

  if (unitError || !unit) {
    return NextResponse.json({ error: 'Unit not found' }, { status: 404 });
  }

  // Compute authoritative total strictly on server from PostgreSQL
  let totalPaise = Number(unit.deposit_paise ?? 0);
  const allowedItems = Array.isArray((unit.specs as Record<string, unknown>)?.pre_order_items)
    ? ((unit.specs as Record<string, unknown>).pre_order_items as Array<{
        id: string;
        price_paise: number;
      }>)
    : [];

  for (const item of parsed.data.preOrderItems) {
    const match = allowedItems.find((a) => a.id === item.id);
    if (match) {
      totalPaise += Number(match.price_paise) * item.quantity;
    }
  }

  if (totalPaise <= 0) {
    return NextResponse.json({ error: 'Amount must be greater than zero' }, { status: 400 });
  }

  const { data: booking, error: bookingError } = await admin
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
      amount_paise: totalPaise,
      currency: 'INR',
      booking_status: 'pending',
      payment_status: 'pending',
    })
    .select('id')
    .single();

  if (bookingError || !booking) {
    return NextResponse.json({ error: 'Failed to create pending booking' }, { status: 500 });
  }

  const receipt = `${VARDANTRA_BRAND.receiptPrefix}${booking.id.replace(/-/g, '').slice(0, 32)}`;
  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const order = await razorpay.orders.create({
    amount: totalPaise,
    currency: 'INR',
    receipt,
  });

  await admin
    .from('bookings_orders')
    .update({ razorpay_order_id: order.id })
    .eq('id', booking.id);

  return NextResponse.json({
    bookingId: booking.id,
    orderId: order.id,
    amount: totalPaise,
    currency: 'INR',
    keyId,
  });
}

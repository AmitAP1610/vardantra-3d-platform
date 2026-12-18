import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  const signature = request.headers.get('x-razorpay-signature');
  const eventId = request.headers.get('x-razorpay-event-id');
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: 'Missing signature or secret' }, { status: 400 });
  }

  const rawBody = await request.text();
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signature, 'utf8');

  if (
    expectedBuf.length !== receivedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
  }

  let payload: {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
  } = {};
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const admin = createAdminClient();

  if (eventId) {
    const { error: eventErr } = await admin.from('webhook_events').insert({
      provider: 'razorpay',
      event_id: eventId,
      event_type: payload.event ?? 'unknown',
    });

    if (eventErr && eventErr.code === '23505') {
      return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    }
  }

  if (payload.event === 'payment.captured') {
    const paymentEntity = payload.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;

    if (orderId) {
      await admin
        .from('bookings_orders')
        .update({
          payment_status: 'paid',
          booking_status: 'confirmed',
          razorpay_payment_id: paymentId ?? null,
        })
        .eq('razorpay_order_id', orderId)
        .neq('payment_status', 'paid');
    }
  }

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { checkoutSchema } from '@/lib/security/validators';

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid checkout payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: 'Razorpay credentials not configured' },
      { status: 503 }
    );
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  // Authoritative price should be fetched from Supabase DB by unitId & tenantSlug
  const amountPaise = 50000;

  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: `rcpt_${Date.now()}`,
  });

  return NextResponse.json({ orderId: order.id, amount: order.amount, currency: order.currency });
}

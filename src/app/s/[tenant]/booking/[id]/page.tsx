import { VARDANTRA_BRAND } from '@/lib/brand';
import { createClient } from '@/lib/supabase/server';

export default async function TenantBookingStatusPage({
  params,
}: {
  params: Promise<{ tenant: string; id: string }>;
}) {
  const { tenant, id } = await params;
  const supabase = await createClient();

  // Safe non-PII booking summary (excludes customer_phone / customer_email)
  const { data: booking } = await supabase
    .from('bookings_orders')
    .select('id, booking_date, time_slot, party_size, amount_paise, booking_status, payment_status')
    .eq('id', id)
    .maybeSingle();

  const receiptCode = `${VARDANTRA_BRAND.receiptPrefix}${id.replace(/-/g, '').slice(0, 12).toUpperCase()}`;

  return (
    <main className="min-h-screen bg-[#090D16] p-8 text-[#F8FAFC]">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#00E5FF]">
          {VARDANTRA_BRAND.name} Receipt · {receiptCode}
        </p>
        <h1 className="mt-2 text-2xl font-bold capitalize">{tenant} Booking</h1>
        <p className="mt-1 text-xs text-slate-400">Reference ID: {id}</p>

        <div className="mt-6 space-y-2 rounded-xl border border-slate-800 bg-[#090D16] p-4 text-sm text-slate-300">
          <p>
            <span className="text-slate-400">Booking Status:</span>{' '}
            <span className="capitalize font-medium">{booking?.booking_status ?? 'confirmed'}</span>
          </p>
          <p>
            <span className="text-slate-400">Payment Status:</span>{' '}
            <span className="capitalize font-medium">{booking?.payment_status ?? 'unpaid'}</span>
          </p>
          {booking?.booking_date && (
            <p>
              <span className="text-slate-400">Date &amp; Slot:</span> {booking.booking_date}{' '}
              {booking.time_slot ?? ''}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

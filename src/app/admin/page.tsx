import Link from 'next/link';
import { requireTenantAdmin } from '@/lib/security/auth';
import { createClient } from '@/lib/supabase/server';

export default async function AdminDashboardPage() {
  const { user, tenantId } = await requireTenantAdmin();
  const supabase = await createClient();

  const { data: bookings } = tenantId
    ? await supabase
        .from('bookings_orders')
        .select('id, customer_name, customer_phone, booking_date, time_slot, party_size, amount_paise, booking_status, payment_status')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(20)
    : { data: [] };

  const { data: waitlist } = tenantId
    ? await supabase
        .from('waitlist_entries')
        .select('id, customer_name, customer_phone, party_size, estimated_wait_min, status')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(20)
    : { data: [] };

  const totalRevenuePaise = (bookings ?? [])
    .filter((b) => b.payment_status === 'paid')
    .reduce((sum, b) => sum + (b.amount_paise ?? 0), 0);

  return (
    <main className="min-h-screen bg-[#090D16] p-8 text-[#F8FAFC]">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Client Admin Dashboard</h1>
            <p className="text-sm text-slate-400">Signed in as {user.email}</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/units"
              className="rounded-lg border border-slate-700 bg-[#111827] px-4 py-2 text-sm hover:border-[#00E5FF]"
            >
              Manage Units
            </Link>
            <Link
              href="/admin/settings"
              className="rounded-lg bg-[#00E5FF] px-4 py-2 text-sm font-semibold text-[#090D16] hover:opacity-90"
            >
              Settings
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
            <p className="text-xs text-slate-400">Bookings</p>
            <p className="mt-2 text-2xl font-bold">{bookings?.length ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
            <p className="text-xs text-slate-400">Active Waitlist</p>
            <p className="mt-2 text-2xl font-bold">{waitlist?.length ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
            <p className="text-xs text-slate-400">Paid Revenue (INR)</p>
            <p className="mt-2 text-2xl font-bold">
              ₹{(totalRevenuePaise / 100).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

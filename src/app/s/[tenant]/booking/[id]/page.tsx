import { BRAND } from '@/lib/brand';

export default async function TenantBookingStatusPage({
  params,
}: {
  params: Promise<{ tenant: string; id: string }>;
}) {
  const { tenant, id } = await params;

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-xs uppercase tracking-wider text-indigo-400">{BRAND.name} Receipt</p>
        <h1 className="mt-2 text-2xl font-bold capitalize">{tenant} Booking</h1>
        <p className="mt-2 text-sm text-slate-400">Booking ID: {id}</p>
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-300">
          Status: Confirmed
        </div>
      </div>
    </main>
  );
}

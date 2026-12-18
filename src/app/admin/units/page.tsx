import { requireTenantAdmin } from '@/lib/security/auth';
import { createClient } from '@/lib/supabase/server';

export default async function AdminUnitsPage() {
  const { tenantId } = await requireTenantAdmin();
  const supabase = await createClient();

  const { data: units } = tenantId
    ? await supabase
        .from('units_3d')
        .select('id, unit_code, label, status, price_paise, deposit_paise, capacity')
        .eq('tenant_id', tenantId)
        .order('unit_code', { ascending: true })
    : { data: [] };

  return (
    <main className="min-h-screen bg-[#090D16] p-8 text-[#F8FAFC]">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">Units &amp; 3D Assets</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage 3D unit coordinates, pricing, statuses, and uploads in{' '}
          <code className="text-[#00E5FF]">vardantra-assets/{tenantId ?? '{tenant_id}'}/</code>.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(units ?? []).map((u) => (
            <div
              key={u.id}
              className="rounded-xl border border-slate-800 bg-[#111827] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#00E5FF]">{u.unit_code}</span>
                <span className="text-xs capitalize text-slate-400">{u.status}</span>
              </div>
              <p className="mt-1 text-sm font-semibold">{u.label}</p>
              <p className="mt-1 text-xs text-slate-400">
                Price: ₹{((u.price_paise ?? 0) / 100).toLocaleString('en-IN')} · Deposit: ₹
                {((u.deposit_paise ?? 0) / 100).toLocaleString('en-IN')}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

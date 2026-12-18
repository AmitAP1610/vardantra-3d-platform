import { requireSuperAdmin } from '@/lib/security/auth';
import { createAdminClient } from '@/lib/supabase/admin';

export default async function SuperAdminPage() {
  const { user } = await requireSuperAdmin();
  const admin = createAdminClient();

  const { data: tenants } = await admin
    .from('tenants')
    .select('id, slug, custom_domain, name, preset, plan_tier, is_active, created_at')
    .order('created_at', { ascending: false });

  return (
    <main className="min-h-screen bg-[#090D16] p-8 text-[#F8FAFC]">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">VARDANTRA Super-Admin</h1>
        <p className="mt-1 text-sm text-slate-400">
          Agency owner console ({user.email}). Onboard/pause clients, domains, plans &amp; presets.
        </p>

        <div className="mt-6 space-y-3">
          {(tenants ?? []).map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-[#111827] p-4"
            >
              <div>
                <p className="text-sm font-semibold">{t.name}</p>
                <p className="text-xs text-slate-400">
                  {t.slug} · {t.preset} · {t.plan_tier}
                  {t.custom_domain ? ` · ${t.custom_domain}` : ''}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  t.is_active
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-red-500/15 text-red-400'
                }`}
              >
                {t.is_active ? 'Active' : 'Paused'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

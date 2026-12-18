import { requireTenantAdmin } from '@/lib/security/auth';
import { createClient } from '@/lib/supabase/server';

export default async function AdminSettingsPage() {
  const { tenantId } = await requireTenantAdmin();
  const supabase = await createClient();

  const { data: tenant } = tenantId
    ? await supabase
        .from('tenants')
        .select('name, primary_color, bg_color, text_color, whatsapp_number, google_review_url, razorpay_key_id')
        .eq('id', tenantId)
        .maybeSingle()
    : { data: null };

  return (
    <main className="min-h-screen bg-[#090D16] p-8 text-[#F8FAFC]">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Venue Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Brand name, colors, WhatsApp number, Google Review URL, and public Razorpay Key ID.
        </p>

        <div className="mt-6 space-y-3 rounded-2xl border border-slate-800 bg-[#111827] p-6 text-sm">
          <p>
            <span className="text-slate-400">Business Name:</span> {tenant?.name ?? '—'}
          </p>
          <p>
            <span className="text-slate-400">Primary Color:</span>{' '}
            <span className="font-mono">{tenant?.primary_color ?? '#00E5FF'}</span>
          </p>
          <p>
            <span className="text-slate-400">WhatsApp:</span> {tenant?.whatsapp_number ?? '—'}
          </p>
          <p>
            <span className="text-slate-400">Razorpay Key ID:</span>{' '}
            <span className="font-mono">{tenant?.razorpay_key_id ?? '—'}</span>
          </p>
        </div>
      </div>
    </main>
  );
}

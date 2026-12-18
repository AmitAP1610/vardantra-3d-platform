import { createClient } from '@/lib/supabase/server';
import { TenantStorefrontClient } from './TenantStorefrontClient';
import type { FloorItem } from '@/components/three/FloorPlanScene';
import type { Unit3D } from '@/components/three/UnitPin';

export default async function TenantPublicPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant: tenantSlugOrDomain } = await params;

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#090D16] p-6 text-center text-[#F8FAFC]">
        <h1 className="text-2xl font-bold">Venue Unavailable</h1>
        <p className="mt-2 text-sm text-slate-400">
          Connect Supabase in .env.local to load live tenant storefronts.
        </p>
      </main>
    );
  }

  const supabase = await createClient();

  // Select ONLY safe public columns (never razorpay_secret_env_alias)
  const { data: tenant } = await supabase
    .from('tenants')
    .select(
      'id, slug, name, preset, is_active, logo_url, primary_color, bg_color, text_color, whatsapp_number'
    )
    .or(`slug.eq.${tenantSlugOrDomain},custom_domain.eq.${tenantSlugOrDomain}`)
    .maybeSingle();

  if (!tenant || !tenant.is_active) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#090D16] p-6 text-center text-[#F8FAFC]">
        <h1 className="text-2xl font-bold">Venue Unavailable</h1>
        <p className="mt-2 text-sm text-slate-400">
          This 3D storefront is currently paused or does not exist.
        </p>
      </main>
    );
  }

  const [{ data: floors }, { data: units }] = await Promise.all([
    supabase
      .from('floors')
      .select('id, name, level_order, glb_url')
      .eq('tenant_id', tenant.id)
      .order('level_order', { ascending: true }),
    supabase
      .from('units_3d')
      .select(
        'id, unit_code, label, status, price_paise, deposit_paise, pos_x, pos_y, pos_z, scale_x, scale_z, capacity, specs, image_url'
      )
      .eq('tenant_id', tenant.id),
  ]);

  return (
    <TenantStorefrontClient
      tenant={{
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        primary_color: tenant.primary_color ?? '#00E5FF',
        bg_color: tenant.bg_color ?? '#090D16',
        text_color: tenant.text_color ?? '#F8FAFC',
        whatsapp_number: tenant.whatsapp_number,
      }}
      floors={(floors ?? []) as FloorItem[]}
      units={(units ?? []) as Unit3D[]}
    />
  );
}

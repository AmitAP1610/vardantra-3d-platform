import { requireTenantAdmin } from '@/lib/security/auth';

export default async function AdminUnitsPage() {
  await requireTenantAdmin();

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">Units & 3D Assets</h1>
        <p className="mt-2 text-sm text-slate-400">
          Edit prices, statuses, 3D coordinates, and upload .glb / .usdz / photo assets.
        </p>
      </div>
    </main>
  );
}

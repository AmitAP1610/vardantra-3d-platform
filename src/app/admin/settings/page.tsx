import { requireTenantAdmin } from '@/lib/security/auth';

export default async function AdminSettingsPage() {
  await requireTenantAdmin();

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-bold">Venue Settings</h1>
        <p className="mt-2 text-sm text-slate-400">
          Configure brand name, colors, logo, WhatsApp number, and Razorpay Key ID.
        </p>
      </div>
    </main>
  );
}

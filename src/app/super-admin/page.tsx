import { requireSuperAdmin } from '@/lib/security/auth';

export default async function SuperAdminPage() {
  const session = await requireSuperAdmin();

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">VARDANTRA Super-Admin</h1>
        <p className="mt-1 text-sm text-slate-400">
          Agency owner console ({session.email}). Onboard/pause clients, domains, plans & presets.
        </p>
      </div>
    </main>
  );
}

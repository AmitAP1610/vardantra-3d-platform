import Link from 'next/link';
import { requireTenantAdmin } from '@/lib/security/auth';

export default async function AdminDashboardPage() {
  const session = await requireTenantAdmin();

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Client Admin Dashboard</h1>
            <p className="text-sm text-slate-400">Signed in as {session.email}</p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/admin/units"
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-900"
            >
              Manage Units
            </Link>
            <Link
              href="/admin/settings"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500"
            >
              Settings
            </Link>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs text-slate-400">Today&apos;s Bookings</p>
            <p className="mt-2 text-2xl font-bold">0</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs text-slate-400">Active Waitlist</p>
            <p className="mt-2 text-2xl font-bold">0</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs text-slate-400">Revenue (INR)</p>
            <p className="mt-2 text-2xl font-bold">₹0</p>
          </div>
        </div>
      </div>
    </main>
  );
}

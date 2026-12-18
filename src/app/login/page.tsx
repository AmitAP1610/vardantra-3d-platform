'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { VARDANTRA_BRAND } from '@/lib/brand';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !data.user) {
      setError(authError?.message ?? 'Invalid credentials');
      setLoading(false);
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', data.user.id);

    const isSuperAdmin = roles?.some((r) => r.role === 'super_admin');
    router.push(isSuperAdmin ? '/super-admin' : '/admin');
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090D16] px-4 text-[#F8FAFC]">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#111827] p-8 shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#00E5FF]" />
          <span className="text-xs font-semibold uppercase tracking-widest text-[#00E5FF]">
            {VARDANTRA_BRAND.name}
          </span>
        </div>
        <h1 className="mt-3 text-xl font-bold">Console Sign In</h1>
        <p className="mt-1 text-sm text-slate-400">
          Access your 3D venue admin or agency workspace.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#00E5FF] px-4 py-2.5 text-sm font-semibold text-[#090D16] transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </main>
  );
}

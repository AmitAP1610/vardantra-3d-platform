import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface AuthSession {
  userId: string;
  email: string;
  role: 'tenant_admin' | 'super_admin' | 'user';
  tenantId: string | null;
}

export async function getSession(): Promise<AuthSession | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const role =
    (user.app_metadata?.role as AuthSession['role']) ?? 'user';
  const tenantId = (user.app_metadata?.tenant_id as string) ?? null;

  return {
    userId: user.id,
    email: user.email ?? '',
    role,
    tenantId,
  };
}

export async function requireTenantAdmin(): Promise<AuthSession> {
  const session = await getSession();
  if (!session || (session.role !== 'tenant_admin' && session.role !== 'super_admin')) {
    redirect('/login');
  }
  return session;
}

export async function requireSuperAdmin(): Promise<AuthSession> {
  const session = await getSession();
  if (!session || session.role !== 'super_admin') {
    redirect('/login');
  }
  return session;
}

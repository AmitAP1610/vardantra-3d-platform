import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type AppRole = 'super_admin' | 'client_admin' | 'customer';

export interface UserRoleRow {
  id: string;
  user_id: string;
  tenant_id: string | null;
  role: AppRole;
}

export async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }
  return { user, supabase };
}

export async function requireTenantAdmin(tenantId?: string) {
  const { user, supabase } = await requireUser();

  const { data: roles, error } = await supabase
    .from('user_roles')
    .select('id, user_id, tenant_id, role')
    .eq('user_id', user.id);

  if (error || !roles || roles.length === 0) {
    redirect('/login');
  }

  const typedRoles = roles as UserRoleRow[];
  const isSuper = typedRoles.some((r) => r.role === 'super_admin');
  if (isSuper) {
    const firstTenant = tenantId ?? typedRoles.find((r) => r.tenant_id)?.tenant_id ?? null;
    return { user, role: 'super_admin' as const, tenantId: firstTenant };
  }

  const tenantRole = typedRoles.find(
    (r) =>
      r.role === 'client_admin' &&
      (tenantId ? r.tenant_id === tenantId : Boolean(r.tenant_id))
  );

  if (!tenantRole || !tenantRole.tenant_id) {
    redirect('/login');
  }

  return {
    user,
    role: 'client_admin' as const,
    tenantId: tenantRole.tenant_id,
  };
}

export async function requireSuperAdmin() {
  const { user, supabase } = await requireUser();

  const { data: roles, error } = await supabase
    .from('user_roles')
    .select('id, role')
    .eq('user_id', user.id)
    .eq('role', 'super_admin');

  if (error || !roles || roles.length === 0) {
    redirect('/login');
  }

  return { user, role: 'super_admin' as const };
}

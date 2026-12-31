'use client';

import { supabase, hasSupabaseConfig } from '@/lib/supabase-client';
import { loadSecuritySettings } from './settings-store';

/**
 * Real admin authentication backed by Supabase Auth.
 *
 * Signing in is not enough on its own: the account must also exist in the
 * `admin_users` table. Row Level Security uses that same table (through the
 * `public.is_admin()` database function) to decide who may write data, so a
 * random authenticated account cannot modify the question bank.
 *
 * There is intentionally no password, default credential, or client-side
 * password comparison anywhere in this file.
 */

const LAST_ACTIVE_KEY = 'admin-auth-last-active-v1';
const LEGACY_AUTH_KEY = 'admin-auth-v1';

export interface AdminAuthResult {
  ok: boolean;
  error?: string;
}

export interface AdminUser {
  id: string;
  email: string | null;
}

async function verifyAdminMembership(userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) return false;
  return Boolean(data);
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<AdminAuthResult> {
  if (!hasSupabaseConfig) {
    return {
      ok: false,
      error: 'Supabase غير مهيأ. تحقق من متغيرات البيئة أولاً.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    return { ok: false, error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' };
  }

  const isAdmin = await verifyAdminMembership(data.user.id);
  if (!isAdmin) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: 'هذا الحساب غير مصرّح له بدخول لوحة الإدارة.',
    };
  }

  touchSession();
  return { ok: true };
}

export async function getAdminUser(): Promise<AdminUser | null> {
  if (!hasSupabaseConfig) return null;

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session?.user) return null;

  const isAdmin = await verifyAdminMembership(session.user.id);
  if (!isAdmin) {
    await supabase.auth.signOut();
    return null;
  }

  return { id: session.user.id, email: session.user.email ?? null };
}

export async function isAdminAuthenticated(): Promise<boolean> {
  return Boolean(await getAdminUser());
}

export async function logoutAdmin(): Promise<void> {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(LAST_ACTIVE_KEY);
    window.localStorage.removeItem(LEGACY_AUTH_KEY);
  }
  if (hasSupabaseConfig) {
    await supabase.auth.signOut();
  }
}

export async function changeAdminPassword(
  password: string
): Promise<AdminAuthResult> {
  if (!hasSupabaseConfig) {
    return { ok: false, error: 'Supabase غير مهيأ.' };
  }
  if (password.length < 12) {
    return { ok: false, error: 'استخدم كلمة مرور من 12 حرفاً على الأقل.' };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      ok: false,
      error: 'تعذر تغيير كلمة المرور. سجّل الدخول من جديد وحاول مرة أخرى.',
    };
  }
  return { ok: true };
}

export function onAdminAuthStateChange(callback: () => void): () => void {
  if (!hasSupabaseConfig) return () => undefined;
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(() => callback());
  return () => subscription.unsubscribe();
}

/** Record the current time as the last activity moment. */
export function touchSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LAST_ACTIVE_KEY, Date.now().toString());
}

/**
 * Return true when the configured inactivity timeout has elapsed. The caller
 * is responsible for awaiting logoutAdmin() and redirecting to the login page.
 */
export function checkSessionExpiry(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const security = loadSecuritySettings();
    if (!security.autoLogout || security.sessionTimeout <= 0) return false;

    const last = Number(window.localStorage.getItem(LAST_ACTIVE_KEY) || 0);
    if (!last) {
      touchSession();
      return false;
    }

    const elapsedMinutes = (Date.now() - last) / 60000;
    return elapsedMinutes >= security.sessionTimeout;
  } catch {
    return false;
  }
}

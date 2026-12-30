'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowRight, Home, Loader2 } from 'lucide-react';
import { signInAdmin } from '../_lib/auth';

/**
 * Admin login backed by Supabase Auth. The account must also be listed in
 * the `admin_users` table; there is no default or shared password.
 */
export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await signInAdmin(email, password);
    setLoading(false);

    if (result.ok) {
      router.replace('/admin');
    } else {
      setError(result.error ?? 'تعذر تسجيل الدخول.');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg glow-primary">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="bg-gradient-to-l from-primary via-primary-glow to-secondary bg-clip-text text-3xl font-black text-transparent">
            لوحة الإدارة
          </h1>
          <p className="text-sm text-muted-foreground">
            سجّل الدخول بحساب الإدارة للوصول إلى لوحة التحكم
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border-2 border-border/50 bg-card/50 p-6 backdrop-blur sm:p-8"
        >
          <label htmlFor="admin-email" className="mb-2 block text-sm font-bold text-foreground">
            البريد الإلكتروني
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            autoFocus
            onChange={(e) => {
              setEmail(e.target.value);
              setError('');
            }}
            placeholder="admin@example.com"
            dir="ltr"
            className="mb-4 w-full rounded-xl border border-input bg-background/60 px-4 py-3 text-left text-sm text-foreground outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />

          <label htmlFor="admin-password" className="mb-2 block text-sm font-bold text-foreground">
            كلمة المرور
          </label>
          <input
            id="admin-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
            placeholder="••••••••••••"
            className="w-full rounded-xl border border-input bg-background/60 px-4 py-3 text-sm text-foreground outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />

          {error && (
            <p className="mt-3 text-xs font-semibold text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-brand-gradient py-3 text-base font-bold text-white shadow-lg transition-all hover:brightness-110 hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
            {loading ? 'جارٍ تسجيل الدخول...' : 'دخول'}
          </button>
        </form>

        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/40 px-4 py-2 text-sm font-semibold text-muted-foreground backdrop-blur transition-all hover:border-primary/50 hover:bg-card/70 hover:text-foreground"
          >
            <Home className="h-4 w-4" />
            العودة للعبة
          </Link>
        </div>
      </div>
    </div>
  );
}

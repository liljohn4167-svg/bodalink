'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Bike, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api, ApiError } from '@/lib/api';
import { Logo, Button, Input, Spinner } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';

export default function SignupPage() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    role: 'client' as 'client' | 'rider',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) router.replace(user.role === 'admin' ? '/admin' : `/${user.role}`);
  }, [user, router]);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (!form.email && !form.phone) return setError('Email or phone is required');
    setLoading(true);
    try {
      const data = await api('/api/auth/signup', {
        method: 'POST',
        body: {
          name: form.name,
          email: form.email || undefined,
          phone: form.phone || undefined,
          password: form.password,
          role: form.role,
        },
      });
      login(data.token, data.user);
      router.replace(`/${form.role}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Create your account" subtitle="Join Bodalink as a client or rider">
      {/* Role toggle */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => set('role', 'client')}
          className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-sm font-semibold ${
            form.role === 'client' ? 'border-brand bg-brand-light text-brand-dark' : 'border-gray-200 text-gray-500'
          }`}
        >
          <User size={20} /> I'm a Client
        </button>
        <button
          type="button"
          onClick={() => set('role', 'rider')}
          className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-sm font-semibold ${
            form.role === 'rider' ? 'border-brand bg-brand-light text-brand-dark' : 'border-gray-200 text-gray-500'
          }`}
        >
          <Bike size={20} /> I'm a Rider
        </button>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" placeholder="Jane Mwangi" value={form.name} onChange={(e) => set('name', e.target.value)} required />
        <Input label="Email" type="email" placeholder="you@email.com" value={form.email} onChange={(e) => set('email', e.target.value)} />
        <Input label="Phone number" placeholder="+2547..." value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={(e) => set('password', e.target.value)} required />
        <Input label="Confirm password" type="password" placeholder="••••••••" value={form.confirm} onChange={(e) => set('confirm', e.target.value)} required />
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Spinner size={16} /> : null} Create account
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link href="/login" className="text-brand hover:underline">
          Log in
        </Link>
      </p>
    </AuthScreen>
  );
}

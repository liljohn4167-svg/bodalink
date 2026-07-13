'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api, ApiError } from '@/lib/api';
import { Logo, Button, Input, Spinner } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';

export default function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) router.replace(user.role === 'admin' ? '/admin' : `/${user.role}`);
  }, [user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: { identifier, password } });
      login(data.token, data.user);
      router.replace(data.user.role === 'admin' ? '/admin' : `/${data.user.role}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Welcome back" subtitle="Log in to your Bodalink account">
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Email or phone number"
          placeholder="you@email.com or +2547..."
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          required
          autoComplete="username"
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? <Spinner size={16} /> : <LogIn size={18} />} Log in
        </Button>
      </form>
      <div className="mt-4 flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="text-brand hover:underline">
          Forgot password?
        </Link>
        <Link href="/signup" className="text-gray-600 hover:underline">
          Create account
        </Link>
      </div>
    </AuthScreen>
  );
}

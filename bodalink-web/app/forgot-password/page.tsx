'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { Logo, Button, Input, Spinner } from '@/components/ui';
import { AuthScreen } from '@/components/AuthScreen';

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/api/auth/forgot-password', { method: 'POST', body: { identifier } });
      setMsg(data.message || 'Reset instructions generated.');
      setStep('reset');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  async function doReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) return setError('Password must be at least 6 characters');
    setLoading(true);
    try {
      const data = await api('/api/auth/reset-password', { method: 'POST', body: { identifier, newPassword } });
      setMsg(data.message || 'Password updated. You can now log in.');
      setTimeout(() => (window.location.href = '/login'), 1200);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Reset failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen title="Reset password" subtitle="Recover access to your account">
      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          <AlertCircle size={16} /> {error}
        </div>
      )}
      {msg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={16} /> {msg}
        </div>
      )}

      {step === 'request' ? (
        <form onSubmit={requestReset} className="space-y-4">
          <Input
            label="Email or phone number"
            placeholder="you@email.com or +2547..."
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Spinner size={16} /> : <KeyRound size={18} />} Send reset code
          </Button>
        </form>
      ) : (
        <form onSubmit={doReset} className="space-y-4">
          <Input
            label="New password"
            type="password"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Spinner size={16} /> : <KeyRound size={18} />} Update password
          </Button>
        </form>
      )}

      <p className="mt-4 text-center text-sm text-gray-600">
        <Link href="/login" className="text-brand hover:underline">
          Back to login
        </Link>
      </p>
    </AuthScreen>
  );
}

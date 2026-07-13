'use client';

import { useState } from 'react';
import { Wallet, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useFetch } from '@/lib/hooks';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, Card, Button, Input, Spinner, EmptyState } from '@/components/ui';

export default function ClientWallet() {
  const { data, loading, refetch } = useFetch<any>('/api/wallet');
  const [amount, setAmount] = useState('500');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function topup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/api/wallet/topup', { method: 'POST', body: { amount: parseFloat(amount) } });
      refetch();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Top-up failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;
  const txns = data?.transactions || [];

  return (
    <div>
      <PageHeader title="Wallet" subtitle="Top up and manage your balance" />
      <Card className="bg-ink text-white">
        <p className="text-sm opacity-70">Available balance</p>
        <p className="text-3xl font-bold">{money(data?.balance ?? 0)}</p>
      </Card>

      <form onSubmit={topup} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
        <Input type="number" min="10" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (KES)" />
        <Button type="submit" disabled={busy}>
          <Plus size={18} /> {busy ? '...' : 'Top up'}
        </Button>
      </form>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <h2 className="mt-6 font-semibold">Transactions</h2>
      <div className="mt-2 space-y-2">
        {txns.length === 0 && <EmptyState title="No transactions yet" />}
        {txns.map((t: any) => (
          <Card key={t.id} className="flex items-center gap-3 py-3">
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${t.type === 'credit' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {t.type === 'credit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{t.reason}</p>
              <p className="text-xs text-muted">{fmtDateTime(t.created_at)}</p>
            </div>
            <span className={`font-semibold ${t.type === 'credit' ? 'text-green-600' : 'text-red-600'}`}>
              {t.type === 'credit' ? '+' : '-'}
              {money(t.amount)}
            </span>
          </Card>
        ))}
      </div>
    </div>
  );
}

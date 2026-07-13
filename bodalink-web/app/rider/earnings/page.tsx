'use client';

import { Wallet, TrendingUp, CalendarDays, ArrowDownLeft } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, StatCard, Card, Spinner, EmptyState } from '@/components/ui';

export default function RiderEarnings() {
  const { data, loading } = useFetch<any>('/api/wallet');
  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;

  const txns = (data?.transactions || []).filter((t: any) => t.type === 'credit');
  const total = txns.reduce((s: number, t: any) => s + parseFloat(t.amount), 0);

  const today = new Date().toISOString().slice(0, 10);
  const todaySum = txns.filter((t: any) => t.created_at?.startsWith(today)).reduce((s: number, t: any) => s + parseFloat(t.amount), 0);

  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const weekSum = txns.filter((t: any) => t.created_at > weekAgo).reduce((s: number, t: any) => s + parseFloat(t.amount), 0);

  return (
    <div>
      <PageHeader title="Earnings" subtitle="Your payouts from completed trips" />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total earnings" value={money(total)} icon={<Wallet size={20} />} />
        <StatCard label="This week" value={money(weekSum)} icon={<TrendingUp size={20} />} />
        <StatCard label="Today" value={money(todaySum)} icon={<CalendarDays size={20} />} />
      </div>

      <h2 className="mt-6 font-semibold">Payout history</h2>
      <div className="mt-2 space-y-2">
        {txns.length === 0 && <EmptyState title="No earnings yet" hint="Complete trips to start earning." />}
        {txns.map((t: any) => (
          <Card key={t.id} className="flex items-center gap-3 py-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-green-100 text-green-700">
              <ArrowDownLeft size={18} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{t.reason}</p>
              <p className="text-xs text-muted">{fmtDateTime(t.created_at)}</p>
            </div>
            <span className="font-semibold text-green-600">+{money(t.amount)}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}

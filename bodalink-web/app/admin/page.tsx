'use client';

import Link from 'next/link';
import { Users, Bike, Route, Wallet, TrendingUp } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, StatCard, Card, Spinner, StatusBadge, Avatar } from '@/components/ui';

export default function AdminDashboard() {
  const { data, loading } = useFetch<any>('/api/admin/analytics');
  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;
  const a = data?.analytics || {};
  const trips = data?.recentTrips || [];

  const statuses = ['pending', 'accepted', 'ongoing', 'completed', 'cancelled'];
  const counts = statuses.map((s) => ({
    s,
    c: trips.filter((t: any) => t.status === s).length,
  }));
  const max = Math.max(1, ...counts.map((x) => x.c));

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Platform overview & operations" />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Clients" value={a.clients ?? 0} icon={<Users size={20} />} />
        <StatCard label="Riders" value={a.riders ?? 0} icon={<Bike size={20} />} accent="#E7F8EF" />
        <StatCard label="Online riders" value={a.onlineRiders ?? 0} icon={<Bike size={20} />} accent="#DCFCE7" />
        <StatCard label="Total trips" value={a.totalTrips ?? 0} icon={<Route size={20} />} />
        <StatCard label="Completed" value={a.completedTrips ?? 0} icon={<Route size={20} />} accent="#DCFCE7" />
        <StatCard label="Revenue (payouts)" value={money(a.revenue ?? 0)} icon={<Wallet size={20} />} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent trips</h2>
            <Link href="/admin/trips" className="text-sm text-brand hover:underline">View all</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted">
                <tr>
                  <th className="py-2">Client</th>
                  <th>Rider</th>
                  <th>Type</th>
                  <th>Fare</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {trips.map((t: any) => (
                  <tr key={t.id} className="border-t border-gray-100">
                    <td className="py-2">{t.client_name}</td>
                    <td>{t.rider_name || '—'}</td>
                    <td className="capitalize">{t.type}</td>
                    <td>{money(t.fare)}</td>
                    <td><StatusBadge status={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><TrendingUp size={18} className="text-brand" /> Trip status</h2>
          <div className="space-y-3">
            {counts.map((x) => (
              <div key={x.s}>
                <div className="mb-1 flex justify-between text-xs capitalize text-muted">
                  <span>{x.s}</span>
                  <span>{x.c}</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100">
                  <div className="h-2 rounded-full bg-brand" style={{ width: `${(x.c / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

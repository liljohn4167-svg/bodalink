'use client';

import { Users, Bike, Route, Wallet, BarChart3 } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { money } from '@/lib/format';
import { PageHeader, StatCard, Card, Spinner, StatusBadge } from '@/components/ui';

export default function AdminAnalytics() {
  const { data, loading } = useFetch<any>('/api/admin/analytics');
  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;
  const a = data?.analytics || {};
  const trips = data?.recentTrips || [];

  const byType = ['ride', 'parcel'];
  const typeCounts = byType.map((t) => ({ t, c: trips.filter((x: any) => x.type === t).length }));
  const maxType = Math.max(1, ...typeCounts.map((x) => x.c));

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Detailed platform metrics" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Clients" value={a.clients ?? 0} icon={<Users size={20} />} />
        <StatCard label="Riders" value={a.riders ?? 0} icon={<Bike size={20} />} />
        <StatCard label="Total trips" value={a.totalTrips ?? 0} icon={<Route size={20} />} />
        <StatCard label="Revenue" value={money(a.revenue ?? 0)} icon={<Wallet size={20} />} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><BarChart3 size={18} className="text-brand" /> Trips by type</h2>
          <div className="space-y-3">
            {typeCounts.map((x) => (
              <div key={x.t}>
                <div className="mb-1 flex justify-between text-xs capitalize text-muted">
                  <span>{x.t}</span>
                  <span>{x.c}</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100">
                  <div className="h-2 rounded-full bg-brand" style={{ width: `${(x.c / maxType) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold">Key ratios</h2>
          <div className="space-y-2 text-sm">
            <Row label="Completion rate" value={a.totalTrips ? `${Math.round(((a.completedTrips || 0) / a.totalTrips) * 100)}%` : '0%'} />
            <Row label="Online rider ratio" value={a.riders ? `${Math.round(((a.onlineRiders || 0) / a.riders) * 100)}%` : '0%'} />
            <Row label="Avg. fare / trip" value={a.totalTrips ? money((a.revenue || 0) / Math.max(1, a.completedTrips || 1) / 0.9) : money(0)} />
            <Row label="Completed trips" value={a.completedTrips ?? 0} />
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="mb-3 font-semibold">Latest activity</h2>
        <div className="space-y-2">
          {trips.slice(0, 8).map((t: any) => (
            <div key={t.id} className="flex items-center justify-between border-t border-gray-100 py-2 text-sm first:border-0">
              <span>{t.client_name} → {t.rider_name || 'unassigned'}</span>
              <div className="flex items-center gap-3">
                <span className="font-medium">{money(t.fare)}</span>
                <StatusBadge status={t.status} />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex items-center justify-between border-t border-gray-100 py-2 first:border-0">
      <span className="text-muted">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

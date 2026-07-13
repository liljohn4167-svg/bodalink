'use client';

import Link from 'next/link';
import { ListOrdered, Package, Bike, ChevronRight } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { money, timeAgo, fmtDateTime } from '@/lib/format';
import { PageHeader, Card, Spinner, StatusBadge, EmptyState } from '@/components/ui';

export default function ClientOrders() {
  const { data, loading } = useFetch<any>('/api/rides');

  if (loading) return <Centered><Spinner size={24} /></Centered>;
  const rides = data?.rides || [];

  return (
    <div>
      <PageHeader title="My Orders" subtitle="All your rides and parcel deliveries" />
      {rides.length === 0 ? (
        <EmptyState title="No orders yet" hint="Book a ride or send a parcel to get started." />
      ) : (
        <div className="space-y-3">
          {rides.map((r: any) => (
            <Link key={r.id} href={`/client/tracking/${r.id}`}>
              <Card className="flex items-center gap-3 p-4 transition hover:border-brand/40">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-light text-brand-dark">
                  {r.type === 'parcel' ? <Package size={20} /> : <Bike size={20} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {r.type === 'parcel' ? 'Parcel to ' : 'Ride to '}
                    {r.dropoff?.address || 'destination'}
                  </p>
                  <p className="text-xs text-muted">
                    {fmtDateTime(r.createdAt)} · {money(r.fare)}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={r.status} />
                  <span className="text-[11px] text-muted">{timeAgo(r.createdAt)}</span>
                </div>
                <ChevronRight size={18} className="text-gray-300" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="grid min-h-[50vh] place-items-center">{children}</div>;
}

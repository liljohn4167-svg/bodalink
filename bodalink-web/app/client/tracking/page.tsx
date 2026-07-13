'use client';

import Link from 'next/link';
import { Navigation, Bike, Package } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { PageHeader, Card, Spinner, StatusBadge, EmptyState } from '@/components/ui';

export default function ClientTrackingList() {
  const { data, loading } = useFetch<any>('/api/rides');
  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;
  const rides = data?.rides || [];
  const active = rides.filter((r: any) => ['accepted', 'ongoing', 'pending'].includes(r.status));

  return (
    <div>
      <PageHeader title="Live Tracking" subtitle="Follow your active trips in real time" />
      {rides.length === 0 && <EmptyState title="No trips to track" hint="Book a ride to see live tracking here." />}
      <div className="space-y-3">
        {active.map((r: any) => (
          <Link key={r.id} href={`/client/tracking/${r.id}`}>
            <Card className="flex items-center gap-3 p-4 hover:border-brand/40">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white">
                {r.type === 'parcel' ? <Package size={20} /> : <Bike size={20} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">{r.type === 'parcel' ? 'Parcel delivery' : 'Ride'}</p>
                <p className="text-xs text-muted">{r.dropoff?.address || 'Destination'}</p>
              </div>
              <StatusBadge status={r.status} />
              <Navigation size={18} className="text-brand" />
            </Card>
          </Link>
        ))}
        {active.length === 0 && rides.length > 0 && (
          <EmptyState title="No active trips" hint="Your completed trips are in My Orders." />
        )}
      </div>
    </div>
  );
}

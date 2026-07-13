'use client';

import Link from 'next/link';
import { MapPin, Package, Wallet, Bell, Navigation, Star, Bike } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useFetch } from '@/lib/hooks';
import { money, timeAgo } from '@/lib/format';
import { PageHeader, StatCard, Card, Spinner, StatusBadge, Avatar, EmptyState } from '@/components/ui';
import MapView from '@/components/map/MapView';

export default function ClientHome() {
  const { user } = useAuth();
  const rides = useFetch<any>('/api/rides');
  const wallet = useFetch<any>('/api/wallet');
  const notifs = useFetch<any>('/api/notifications');
  const riders = useFetch<any>('/api/riders?online=true');

  const all = rides.data?.rides || [];
  const active = all.find((r: any) => r.status === 'accepted' || r.status === 'ongoing');
  const unread = notifs.data?.unread || 0;
  const balance = wallet.data?.balance ?? 0;
  const onlineRiders = riders.data?.riders || [];

  return (
    <div>
      <PageHeader title={`Hi, ${user?.name?.split(' ')[0] || 'there'} 👋`} subtitle="Where would you like to go?" />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Active trip" value={active ? <StatusBadge status={active.status} /> : 'None'} icon={<Navigation size={20} />} />
        <StatCard label="Wallet balance" value={money(balance)} icon={<Wallet size={20} />} />
        <StatCard label="Notifications" value={unread} icon={<Bell size={20} />} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Nearby riders</h2>
            <span className="text-sm text-muted">{onlineRiders.length} online</span>
          </div>
          <div className="h-64 overflow-hidden rounded-2xl border border-gray-100">
            <MapView
              center={[-1.286, 36.817]}
              zoom={12}
              riders={onlineRiders.filter((r: any) => r.lat && r.lng).map((r: any) => ({ lat: r.lat, lng: r.lng }))}
            />
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {onlineRiders.slice(0, 4).map((r: any) => (
              <div key={r.id} className="card flex items-center gap-3 p-3">
                <Avatar name={r.name} src={r.avatar} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <p className="flex items-center gap-1 text-xs text-muted">
                    <Star size={12} className="text-amber-400" /> {r.rating} · {r.vehicleType}
                  </p>
                </div>
                {r.verified && <span className="chip bg-green-100 text-green-700">Verified</span>}
              </div>
            ))}
            {onlineRiders.length === 0 && <EmptyState title="No riders online nearby" hint="Try again shortly." />}
          </div>
        </div>

        <div className="space-y-3">
          <Link href="/client/book-ride" className="flex items-center gap-3 rounded-2xl bg-brand p-4 text-white">
            <MapPin size={22} /> <div><p className="font-bold">Book a ride</p><p className="text-xs opacity-80">Quick boda boda pickup</p></div>
          </Link>
          <Link href="/client/parcel" className="flex items-center gap-3 rounded-2xl bg-ink p-4 text-white">
            <Package size={22} /> <div><p className="font-bold">Send a parcel</p><p className="text-xs opacity-80">Documents & packages</p></div>
          </Link>
          {active && (
            <Link href={`/client/tracking/${active.id}`} className="block rounded-2xl border border-brand/30 bg-brand-light p-4">
              <p className="text-sm font-semibold text-brand-dark">Track your current trip</p>
              <p className="text-xs text-muted">{active.type === 'parcel' ? 'Parcel delivery' : 'Ride'} · {active.status}</p>
            </Link>
          )}
          <Card>
            <p className="text-sm font-semibold">Recent activity</p>
            <div className="mt-2 space-y-2">
              {all.slice(0, 3).map((r: any) => (
                <div key={r.id} className="flex items-center justify-between text-sm">
                  <span className="text-muted">{timeAgo(r.createdAt)}</span>
                  <StatusBadge status={r.status} />
                </div>
              ))}
              {all.length === 0 && <p className="text-sm text-muted">No trips yet.</p>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

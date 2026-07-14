'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Wallet, Inbox, ListOrdered, Navigation, Radio, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useFetch } from '@/lib/hooks';
import { connectSocket } from '@/lib/socket';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import { PageHeader, StatCard, Card, Spinner, StatusBadge, EmptyState } from '@/components/ui';
import { OnlineToggle } from '@/components/OnlineToggle';
import MapView from '@/components/map/MapView';

export default function RiderHome() {
  const { user, token } = useAuth();
  const rides = useFetch<any>('/api/rides');
  const available = useFetch<any>('/api/rides?scope=available');
  const wallet = useFetch<any>('/api/wallet');

  const myRides = rides.data?.rides || [];
  const current = myRides.find((r: any) => r.status === 'accepted' || r.status === 'ongoing');
  const pendingCount = available.data?.rides?.length || 0;

  const today = new Date().toISOString().slice(0, 10);
  const earningsToday = (wallet.data?.transactions || [])
    .filter((t: any) => t.type === 'credit' && t.created_at?.startsWith(today))
    .reduce((s: number, t: any) => s + parseFloat(t.amount), 0);

  // Demo: simulate live movement toward drop-off so clients can see tracking.
  const [sim, setSim] = useState(false);
  const [riderPos, setRiderPos] = useState<{ lat: number; lng: number } | null>(
    user?.rider?.lat ? { lat: user.rider.lat, lng: user.rider.lng } : null,
  );
  const posRef = useRef<{ lat: number; lng: number } | null>(riderPos);

  useEffect(() => {
    if (!token) return;
    connectSocket(token);
  }, [token]);

  useEffect(() => {
    if (!sim || !current) return;
    const base = posRef.current || (current.pickup ? { lat: current.pickup.lat, lng: current.pickup.lng } : null);
    if (!base) return;
    posRef.current = base;
    const id = setInterval(() => {
      const p = posRef.current!;
      const drop = current.dropoff;
      const nlat = p.lat + (drop.lat - p.lat) * 0.15 + (Math.random() - 0.5) * 0.001;
      const nlng = p.lng + (drop.lng - p.lng) * 0.15 + (Math.random() - 0.5) * 0.001;
      posRef.current = { lat: nlat, lng: nlng };
      setRiderPos({ lat: nlat, lng: nlng });
      api('/api/tracking/location', { method: 'POST', body: { lat: nlat, lng: nlng, rideId: current.id } }).catch(() => {});
    }, 2500);
    return () => clearInterval(id);
  }, [sim, current]);

  return (
    <div>
      <PageHeader title={`Hi, ${user?.name?.split(' ')[0] || 'rider'} 👋`} subtitle="Your dashboard" action={<OnlineToggle />} />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Earnings today" value={money(earningsToday)} icon={<Wallet size={20} />} />
        <StatCard label="Available requests" value={pendingCount} icon={<Inbox size={20} />} />
        <StatCard label="My trips" value={myRides.length} icon={<ListOrdered size={20} />} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Live map</h2>
            {current && (
              <button onClick={() => setSim((s) => !s)} className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${sim ? 'bg-red-100 text-red-600' : 'bg-brand-light text-brand-dark'}`}>
                <Radio size={14} /> {sim ? 'Stop demo movement' : 'Demo: simulate movement'}
              </button>
            )}
          </div>
          <div className="h-64 overflow-hidden rounded-2xl border border-gray-100">
            <MapView
              pickup={current?.pickup}
              dropoff={current?.dropoff}
              rider={riderPos || (user?.rider?.lat ? { lat: user.rider.lat, lng: user.rider.lng } : null)}
              center={current?.pickup ? [current.pickup.lat, current.pickup.lng] : [-1.286, 36.817]}
              zoom={14}
            />
          </div>
        </div>

        <div className="space-y-3">
          {current ? (
            <Link href="/rider/trips" className="block rounded-2xl border border-brand/30 bg-brand-light p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-brand-dark">
                <Navigation size={16} /> Current trip
              </p>
              <p className="mt-1 text-xs text-muted">{current.type === 'parcel' ? 'Parcel delivery' : 'Ride'} · {current.status}</p>
            </Link>
          ) : (
            <Card>
              <p className="text-sm font-semibold">No active trip</p>
              <p className="text-xs text-muted">Accept a request to get started.</p>
            </Card>
          )}
          <Link href="/rider/requests" className="flex items-center gap-3 rounded-2xl bg-ink p-4 text-white">
            <Inbox size={22} /> <div><p className="font-bold">Incoming requests</p><p className="text-xs opacity-80">{pendingCount} waiting</p></div>
          </Link>
          <Card>
            <p className="text-sm font-semibold">Status</p>
            <div className="mt-2"><StatusBadge status={user?.rider?.online ? 'online' : 'offline'} /></div>
            <p className="mt-2 text-xs text-muted">Go online to receive ride requests.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { ListOrdered, Play, CheckCircle2, Bike, Package } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, Card, Spinner, StatusBadge, EmptyState, Button } from '@/components/ui';

export default function RiderTrips() {
  const { data, loading, refetch } = useFetch<any>('/api/rides');
  const [busyId, setBusyId] = useState('');

  async function act(id: string, action: 'start' | 'complete') {
    setBusyId(id);
    try {
      const r = await api(`/api/rides/${id}/${action}`, { method: 'POST' });
      if (action === 'complete') alert(`Trip completed. You earned ${money((r.ride.fare * 0.9).toFixed(0))}.`);
      refetch();
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Action failed');
    } finally {
      setBusyId('');
    }
  }

  const trips = data?.rides || [];

  return (
    <div>
      <PageHeader title="My Trips" subtitle="Current and past trips" />
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center"><Spinner size={24} /></div>
      ) : trips.length === 0 ? (
        <EmptyState title="No trips yet" hint="Accept a request to start earning." />
      ) : (
        <div className="space-y-3">
          {trips.map((t: any) => (
            <Card key={t.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold">
                  {t.type === 'parcel' ? <Package size={18} className="text-brand" /> : <Bike size={18} className="text-brand" />}
                  {t.type === 'parcel' ? 'Parcel' : 'Ride'}
                </span>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-2 text-sm text-muted">To: {t.dropoff?.address}</p>
              <p className="text-xs text-gray-400">{fmtDateTime(t.createdAt)} · {money(t.fare)}</p>
              <div className="mt-3 flex gap-2">
                {t.status === 'accepted' && (
                  <Button onClick={() => act(t.id, 'start')} disabled={busyId === t.id}>
                    <Play size={16} /> Start trip
                  </Button>
                )}
                {t.status === 'ongoing' && (
                  <Button onClick={() => act(t.id, 'complete')} disabled={busyId === t.id}>
                    <CheckCircle2 size={16} /> Complete & charge
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

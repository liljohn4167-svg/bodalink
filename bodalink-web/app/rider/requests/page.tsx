'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Inbox, MapPin, Navigation, Check } from 'lucide-react';
import { useFetch } from '@/lib/hooks';
import { api, ApiError } from '@/lib/api';
import { money } from '@/lib/format';
import { PageHeader, Card, Spinner, StatusBadge, EmptyState, Button, Avatar } from '@/components/ui';

export default function RiderRequests() {
  const { data, loading, refetch } = useFetch<any>('/api/rides?scope=available');
  const router = useRouter();
  const [busyId, setBusyId] = useState('');

  async function accept(id: string) {
    setBusyId(id);
    try {
      await api(`/api/rides/${id}/accept`, { method: 'POST' });
      refetch();
      router.push('/rider/trips');
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Could not accept');
      setBusyId('');
    }
  }

  const requests = data?.rides || [];

  return (
    <div>
      <PageHeader title="Incoming Requests" subtitle="New ride & parcel requests near you" />
      {loading ? (
        <div className="grid min-h-[40vh] place-items-center"><Spinner size={24} /></div>
      ) : requests.length === 0 ? (
        <EmptyState title="No requests right now" hint="Stay online to receive new requests." />
      ) : (
        <div className="space-y-3">
          {requests.map((r: any) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-center justify-between">
                <span className="chip bg-brand-light text-brand-dark capitalize">{r.type}</span>
                <span className="text-sm font-bold">{money(r.fare)}</span>
              </div>
              <div className="mt-3 space-y-1 text-sm">
                <p className="flex items-center gap-2 text-muted"><MapPin size={15} className="text-brand" /> {r.pickup?.address || 'Pickup'}</p>
                <p className="flex items-center gap-2 text-muted"><Navigation size={15} className="text-ink" /> {r.dropoff?.address || 'Drop-off'}</p>
                {r.description && <p className="text-xs text-gray-400">{r.description}</p>}
              </div>
              <Button className="mt-3 w-full" disabled={busyId === r.id} onClick={() => accept(r.id)}>
                <Check size={18} /> {busyId === r.id ? 'Accepting…' : 'Accept request'}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

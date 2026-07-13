'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, LocateFixed, MapPin, Loader2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { NAIROBI_AREAS, findArea, haversineKm, estimateFare } from '@/lib/constants';
import { PageHeader, Button, Input, Select, Textarea, Card, Spinner } from '@/components/ui';

const CBD = NAIROBI_AREAS[0];

export default function ParcelPage() {
  const router = useRouter();
  const [pickup, setPickup] = useState({ address: 'Nairobi CBD', lat: CBD.lat, lng: CBD.lng });
  const [dropArea, setDropArea] = useState(NAIROBI_AREAS[1].name);
  const [form, setForm] = useState({ recipientName: '', recipientPhone: '', weight: '0-2kg', size: 'Small', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const drop = findArea(dropArea)!;
  const dist = haversineKm(pickup.lat, pickup.lng, drop.lat, drop.lng);
  const fare = estimateFare(dist, 'parcel');

  function useLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setPickup({ address: 'My current location', lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) }),
      () => setError('Could not get location'),
    );
  }
  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!form.recipientName || !form.recipientPhone) return setError('Recipient name and phone are required');
    setLoading(true);
    try {
      const data = await api('/api/rides', {
        method: 'POST',
        body: {
          type: 'parcel',
          pickupAddress: pickup.address,
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          dropoffAddress: drop.name,
          dropoffLat: drop.lat,
          dropoffLng: drop.lng,
          recipientName: form.recipientName,
          recipientPhone: form.recipientPhone,
          weight: form.weight,
          size: form.size,
          description: form.description,
        },
      });
      router.push(`/client/tracking/${data.ride.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed');
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader title="Send a parcel" subtitle="Deliver documents & packages across the city" />
      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4">
          <div>
            <p className="label">Pickup location</p>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2.5">
              <MapPin size={18} className="text-brand" />
              <span className="text-sm">{pickup.address}</span>
              <button type="button" onClick={useLocation} className="ml-auto flex items-center gap-1 text-xs font-semibold text-brand">
                <LocateFixed size={14} /> Use my location
              </button>
            </div>
          </div>
          <Select label="Drop-off area" value={dropArea} onChange={(e) => setDropArea(e.target.value)}>
            {NAIROBI_AREAS.map((a) => (
              <option key={a.name} value={a.name}>
                {a.name}
              </option>
            ))}
          </Select>
          <Input label="Recipient name" placeholder="John Doe" value={form.recipientName} onChange={(e) => set('recipientName', e.target.value)} required />
          <Input label="Recipient phone" placeholder="+2547..." value={form.recipientPhone} onChange={(e) => set('recipientPhone', e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Weight" value={form.weight} onChange={(e) => set('weight', e.target.value)}>
              <option>0-2kg</option>
              <option>2-5kg</option>
              <option>5-10kg</option>
              <option>10kg+</option>
            </Select>
            <Select label="Size" value={form.size} onChange={(e) => set('size', e.target.value)}>
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
            </Select>
          </div>
          <Textarea label="Description (optional)" placeholder="Fragile envelope, etc." value={form.description} onChange={(e) => set('description', e.target.value)} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Spinner size={16} /> : <Package size={18} />} Send parcel
          </Button>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <p className="text-sm text-muted">Estimated distance</p>
            <p className="text-2xl font-bold">{dist.toFixed(1)} km</p>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-ink p-4 text-white">
            <span className="text-sm">Estimated delivery fee</span>
            <span className="text-xl font-bold">KES {fare.toLocaleString()}</span>
          </div>
          <p className="mt-2 text-xs text-muted">A verified rider will pick up and deliver your parcel with live tracking.</p>
        </Card>
      </form>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, LocateFixed, Bike, ArrowRight, Loader2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { NAIROBI_AREAS, findArea, haversineKm, estimateFare } from '@/lib/constants';
import { PageHeader, Button, Input, Select, Card, Spinner } from '@/components/ui';

const CBD = NAIROBI_AREAS[0];

export default function BookRidePage() {
  const router = useRouter();
  const [pickup, setPickup] = useState({ address: 'Nairobi CBD', lat: CBD.lat, lng: CBD.lng });
  const [dropArea, setDropArea] = useState(NAIROBI_AREAS[1].name);
  const [vehicle, setVehicle] = useState('bodaboda');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const drop = findArea(dropArea)!;
  const dist = haversineKm(pickup.lat, pickup.lng, drop.lat, drop.lng);
  const fare = estimateFare(dist, 'ride');

  function useLocation() {
    if (!navigator.geolocation) return setError('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => setPickup({ address: 'My current location', lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5) }),
      () => setError('Could not get location; using Nairobi CBD'),
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/api/rides', {
        method: 'POST',
        body: {
          type: 'ride',
          pickupAddress: pickup.address,
          pickupLat: pickup.lat,
          pickupLng: pickup.lng,
          dropoffAddress: drop.name,
          dropoffLat: drop.lat,
          dropoffLng: drop.lng,
          description: vehicle,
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
      <PageHeader title="Book a ride" subtitle="Set pickup & drop-off to get a fare estimate" />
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
          <Select label="Vehicle type" value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
            <option value="bodaboda">Boda boda (1 passenger)</option>
            <option value="bodaboda+">Boda boda+ (2 passengers)</option>
            <option value="cargo">Cargo boda (large items)</option>
          </Select>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Spinner size={16} /> : <Bike size={18} />} Confirm ride
          </Button>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <p className="text-sm text-muted">Estimated distance</p>
            <p className="text-2xl font-bold">{dist.toFixed(1)} km</p>
            <div className="my-4 h-40 overflow-hidden rounded-xl">
              <div className="grid h-full place-items-center bg-gradient-to-br from-brand-light to-white text-brand-dark">
                <MapPin size={28} />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-ink p-4 text-white">
            <span className="text-sm">Estimated fare</span>
            <span className="text-xl font-bold">KES {fare.toLocaleString()}</span>
          </div>
          <p className="mt-2 text-xs text-muted">Final fare is confirmed by the system when a rider accepts.</p>
        </Card>
      </form>
    </div>
  );
}

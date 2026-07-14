'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Navigation, Bike, Package, Star, X, Phone } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { api, getToken } from '@/lib/api';
import { connectSocket, onSocket, subscribeRide, unsubscribeRide } from '@/lib/socket';
import { money, fmtDateTime } from '@/lib/format';
import { PageHeader, Card, Spinner, StatusBadge, Button, Avatar, Textarea } from '@/components/ui';
import MapView from '@/components/map/MapView';

export default function TrackRidePage() {
  const { id } = useParams() as { id: string };
  const { token, user } = useAuth();
  const [ride, setRide] = useState<any>(null);
  const [riderPos, setRiderPos] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [rated, setRated] = useState(false);

  useEffect(() => {
    let cancel = false;
    api(`/api/rides/${id}`)
      .then((d) => {
        if (cancel) return;
        setRide(d.ride);
        if (d.ride.rider) setRiderPos({ lat: d.ride.rider.lat, lng: d.ride.rider.lng });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
    return () => {
      cancel = true;
    };
  }, [id]);

  useEffect(() => {
    if (!token) return;
    connectSocket(token);
    subscribeRide(id);
    const off = onSocket((msg: any) => {
      if (msg.type === 'location' && ride && msg.userId === ride.rider?.id) {
        setRiderPos({ lat: msg.lat, lng: msg.lng });
      }
      if (msg.type === 'ride_update' && msg.ride?.id === id) {
        setRide(msg.ride);
        if (msg.ride.rider) setRiderPos({ lat: msg.ride.rider.lat, lng: msg.ride.rider.lng });
      }
    });
    return () => {
      off();
      unsubscribeRide(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, id, ride?.rider?.id]);

  // Poll for live updates (works with or without WebSocket).
  useEffect(() => {
    const t = setInterval(async () => {
      try {
        const d = await api(`/api/rides/${id}`);
        setRide(d.ride);
        if (d.ride.rider) setRiderPos({ lat: d.ride.rider.lat, lng: d.ride.rider.lng });
      } catch {
        /* ignore */
      }
    }, 4000);
    return () => clearInterval(t);
  }, [id]);

  async function cancel() {
    await api(`/api/rides/${id}/cancel`, { method: 'POST' });
    setRide((r: any) => ({ ...r, status: 'cancelled' }));
  }
  async function submitRating(e: React.FormEvent) {
    e.preventDefault();
    await api(`/api/rides/${id}/rate`, { method: 'POST', body: { score: rating, comment } });
    setRated(true);
  }

  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner size={24} /></div>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!ride) return <p>Ride not found.</p>;

  const canCancel = ['pending', 'accepted', 'ongoing'].includes(ride.status);

  return (
    <div>
      <PageHeader title={ride.type === 'parcel' ? 'Parcel tracking' : 'Ride tracking'} subtitle="Live position of your rider" />

      <div className="h-72 overflow-hidden rounded-2xl border border-gray-100">
        <MapView
          pickup={ride.pickup}
          dropoff={ride.dropoff}
          rider={riderPos}
          center={ride.pickup ? [ride.pickup.lat, ride.pickup.lng] : undefined}
          zoom={14}
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <StatusBadge status={ride.status} />
        {canCancel && (
          <Button variant="outline" className="!text-red-600" onClick={cancel}>
            <X size={16} /> Cancel
          </Button>
        )}
      </div>

      {ride.rider && (
        <Card className="mt-3 flex items-center gap-3">
          <Avatar name={ride.rider.name} src={ride.rider.avatar} size={44} />
          <div className="flex-1">
            <p className="font-semibold">{ride.rider.name}</p>
            <p className="text-xs text-muted">
              {ride.rider.vehicleType} · {ride.rider.plate} · ⭐ {ride.rider.rating}
            </p>
          </div>
          <a href={`tel:${ride.rider.phone || ''}`} className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white">
            <Phone size={18} />
          </a>
        </Card>
      )}

      <Card className="mt-3 space-y-1 text-sm">
        <Row label="Pickup" value={ride.pickup?.address} />
        <Row label="Drop-off" value={ride.dropoff?.address} />
        <Row label="Distance" value={`${ride.distanceKm} km`} />
        <Row label="Fare" value={money(ride.fare)} />
        <Row label="Booked" value={fmtDateTime(ride.createdAt)} />
      </Card>

      {ride.status === 'completed' && !rated && (
        <Card className="mt-3">
          <p className="font-semibold">Rate your {ride.type === 'parcel' ? 'delivery' : 'ride'}</p>
          <form onSubmit={submitRating} className="mt-2 space-y-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => setRating(n)}>
                  <Star size={26} className={n <= rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
                </button>
              ))}
            </div>
            <Textarea placeholder="Comments (optional)" value={comment} onChange={(e) => setComment(e.target.value)} />
            <Button type="submit">Submit rating</Button>
          </form>
        </Card>
      )}
      {rated && <p className="mt-3 text-center text-sm text-green-600">Thanks for your rating!</p>}
    </div>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className="font-medium">{value || '—'}</span>
    </div>
  );
}

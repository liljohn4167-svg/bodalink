'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect } from 'react';

function pin(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="background:${color};width:18px;height:18px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.3)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 18],
  });
}
const pickupIcon = pin('#0EA55B');
const dropoffIcon = pin('#0B0B0B');
const riderIcon = pin('#2563eb');

function Recenter({ pos }: { pos: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(pos, Math.max(map.getZoom(), 15));
  }, [pos, map]);
  return null;
}

export default function LiveMap({
  pickup,
  dropoff,
  rider,
  riders,
  center,
  zoom = 13,
}: {
  pickup?: { lat: number; lng: number } | null;
  dropoff?: { lat: number; lng: number } | null;
  rider?: { lat: number; lng: number } | null;
  riders?: { lat: number; lng: number }[];
  center?: [number, number];
  zoom?: number;
}) {
  const pts = [pickup, dropoff, rider, ...(riders || [])].filter(Boolean) as { lat: number; lng: number }[];
  const c: [number, number] =
    center || (pts[0] ? [pts[0].lat, pts[0].lng] : [-1.286, 36.817]);
  return (
    <MapContainer center={c} zoom={zoom} style={{ height: '100%', width: '100%', borderRadius: '16px' }} scrollWheelZoom={false}>
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {pickup && (
        <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}>
          <Popup>Pickup</Popup>
        </Marker>
      )}
      {dropoff && (
        <Marker position={[dropoff.lat, dropoff.lng]} icon={dropoffIcon}>
          <Popup>Drop-off</Popup>
        </Marker>
      )}
      {(riders || []).map((r, i) => (
        <Marker key={i} position={[r.lat, r.lng]} icon={riderIcon}>
          <Popup>Rider</Popup>
        </Marker>
      ))}
      {rider && (
        <Marker position={[rider.lat, rider.lng]} icon={riderIcon}>
          <Popup>Rider</Popup>
        </Marker>
      )}
      {rider && <Recenter pos={[rider.lat, rider.lng]} />}
    </MapContainer>
  );
}

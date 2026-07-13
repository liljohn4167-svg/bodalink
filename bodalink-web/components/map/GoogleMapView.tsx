'use client';

import { useEffect, useRef } from 'react';

let scriptPromise: Promise<void> | null = null;
function loadGoogleMaps(key: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject();
  if ((window as any).google?.maps) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Google Maps failed to load'));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

// Used automatically when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set.
export default function GoogleMapView({
  pickup,
  dropoff,
  rider,
  zoom = 14,
}: {
  pickup?: { lat: number; lng: number } | null;
  dropoff?: { lat: number; lng: number } | null;
  rider?: { lat: number; lng: number } | null;
  zoom?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key || !ref.current) return;
    let cancelled = false;
    loadGoogleMaps(key)
      .then(() => {
        if (cancelled || !ref.current) return;
        const center = pickup
          ? { lat: pickup.lat, lng: pickup.lng }
          : rider
            ? { lat: rider.lat, lng: rider.lng }
            : { lat: -1.286, lng: 36.817 };
        mapRef.current = new (window as any).google.maps.Map(ref.current, { center, zoom });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const gm = (window as any).google?.maps;
    if (!gm || !mapRef.current) return;
    const set = (key: string, pos: any, color: string) => {
      if (!pos) return;
      if (markersRef.current[key]) markersRef.current[key].setPosition(pos);
      else
        markersRef.current[key] = new gm.Marker({
          position: pos,
          map: mapRef.current,
          title: key,
          icon: `http://maps.google.com/mapfiles/ms/icons/${color}-dot.png`,
        });
    };
    set('pickup', pickup, 'green');
    set('dropoff', dropoff, 'black');
    set('rider', rider, 'blue');
    if (rider) mapRef.current.setCenter({ lat: rider.lat, lng: rider.lng });
  }, [pickup, dropoff, rider]);

  return <div ref={ref} style={{ height: '100%', width: '100%', borderRadius: 16 }} />;
}

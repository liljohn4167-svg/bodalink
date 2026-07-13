'use client';

import dynamic from 'next/dynamic';

const LeafletMap = dynamic(() => import('./LiveMap'), { ssr: false });
const GoogleMap = dynamic(() => import('./GoogleMapView'), { ssr: false });

// Uses Google Maps when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set,
// otherwise falls back to OpenStreetMap (Leaflet) which needs no API key.
export default function MapView(props: any) {
  const useGoogle = !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  return useGoogle ? <GoogleMap {...props} /> : <LeafletMap {...props} />;
}

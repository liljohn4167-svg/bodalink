export const NAIROBI_AREAS = [
  { name: 'Nairobi CBD', lat: -1.286, lng: 36.817 },
  { name: 'Westlands', lat: -1.265, lng: 36.803 },
  { name: 'Karen', lat: -1.319, lng: 36.713 },
  { name: 'Eastleigh', lat: -1.276, lng: 36.85 },
  { name: 'Imara Daima', lat: -1.323, lng: 36.876 },
  { name: 'Ruaka', lat: -1.217, lng: 36.835 },
  { name: 'Ngong', lat: -1.347, lng: 36.8 },
  { name: 'Umoja', lat: -1.273, lng: 36.876 },
  { name: 'Ruiru', lat: -1.147, lng: 37.005 },
  { name: 'Thika', lat: -1.033, lng: 37.069 },
  { name: 'Kileleshwa', lat: -1.275, lng: 36.786 },
  { name: 'Langata', lat: -1.359, lng: 36.764 },
];

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function estimateFare(distKm: number, type: 'ride' | 'parcel' = 'ride'): number {
  const base = type === 'parcel' ? 80 : 50;
  const perKm = type === 'parcel' ? 35 : 25;
  return Math.round((base + distKm * perKm) * 100) / 100;
}

export function findArea(name: string) {
  return NAIROBI_AREAS.find((a) => a.name === name) || null;
}

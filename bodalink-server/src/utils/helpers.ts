// Haversine distance in kilometers between two coordinates.
export function distanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Rough fare estimate (KES) based on distance.
export function estimateFare(distanceKm: number, type: 'ride' | 'parcel' = 'ride'): number {
  const base = type === 'parcel' ? 80 : 50;
  const perKm = type === 'parcel' ? 35 : 25;
  return Math.round((base + distanceKm * perKm) * 100) / 100;
}

export function publicUser(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    avatar: row.avatar,
    status: row.status,
    createdAt: row.created_at,
    rider: row.rider || undefined,
  };
}

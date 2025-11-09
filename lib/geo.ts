export type LatLng = { lat: number; lng: number };

const EARTH_RADIUS_KM = 6371;

const toRadians = (value: number) => (value * Math.PI) / 180;

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const dLat = toRadians(bLat - aLat);
  const dLng = toRadians(bLng - aLng);

  const hav =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(aLat)) *
      Math.cos(toRadians(bLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.asin(Math.min(1, Math.sqrt(hav)));
  return EARTH_RADIUS_KM * c;
}

export function estimateWalkMins(
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number,
  walkingSpeedKmh = 5
) {
  const distanceKm = haversineKm(aLat, aLng, bLat, bLng);
  if (!Number.isFinite(distanceKm)) return null;
  return Math.round((distanceKm / walkingSpeedKmh) * 60);
}

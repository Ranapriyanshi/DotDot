import type { ShapeType } from './shapes';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

export interface RouteResponse {
  coordinates: [number, number][]; // [lng, lat] pairs for Mapbox
  distance_km: number;
  shape: ShapeType;
}

export async function generateRoute(params: {
  lat: number;
  lng: number;
  distanceKm: number;
  shape: ShapeType;
  token: string;
}): Promise<RouteResponse> {
  const res = await fetch(`${BASE}/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.token}`,
    },
    body: JSON.stringify({
      lat: params.lat,
      lng: params.lng,
      distance_km: params.distanceKm,
      shape: params.shape,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `HTTP ${res.status}`);
  }

  return res.json();
}

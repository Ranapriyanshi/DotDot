import type { ShapeType } from './shapes';

export interface Walk {
  id: string;
  clerk_user_id: string;
  shape: ShapeType;
  distance_km: number;
  duration_seconds: number | null;
  completed: boolean;
  created_at: string;
  share_image_url: string | null;
}

export interface MemoryDot {
  id: string;
  clerk_user_id: string;
  title: string;
  note: string | null;
  photo_url: string | null;
  lat: number;
  lng: number;
  created_at: string;
}

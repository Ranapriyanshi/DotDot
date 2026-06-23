import { create } from 'zustand';
import type { ShapeType } from './shapes';

interface ActiveWalk {
  shape: ShapeType;
  distanceKm: number;
  routeCoords: [number, number][];
  startLocation: { lat: number; lng: number };
  startedAt: string;
}

interface WalkStore {
  activeWalk: ActiveWalk | null;
  setWalk: (walk: ActiveWalk) => void;
  clearWalk: () => void;
}

export const useWalkStore = create<WalkStore>((set) => ({
  activeWalk: null,
  setWalk: (walk) => set({ activeWalk: walk }),
  clearWalk: () => set({ activeWalk: null }),
}));

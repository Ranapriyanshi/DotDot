import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapboxGL from '@rnmapbox/maps';
import { supabase } from '~/lib/supabase';
import { useWalkStore } from '~/lib/store';
import { useAuth } from '@clerk/clerk-expo';

const LOCATION_TASK = 'dotdot-walk-tracking';

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function haversineKm(
  [lat1, lng1]: [number, number],
  [lat2, lng2]: [number, number]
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

export default function WalkScreen() {
  const router = useRouter();
  const { userId } = useAuth();
  const walk = useWalkStore((s) => s.activeWalk);
  const clearWalk = useWalkStore((s) => s.clearWalk);

  const [trackedCoords, setTrackedCoords] = useState<[number, number][]>([]);
  const [distanceWalked, setDistanceWalked] = useState(0);
  const [duration, setDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!walk) {
      router.replace('/(tabs)/');
      return;
    }

    let sub: Location.LocationSubscription | null = null;

    (async () => {
      const { status } = await Location.requestBackgroundPermissionsAsync();
      if (status !== 'granted') return;

      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          distanceInterval: 5, // update every 5 metres
        },
        (loc) => {
          const point: [number, number] = [loc.coords.latitude, loc.coords.longitude];
          setTrackedCoords((prev) => {
            if (prev.length > 0) {
              const added = haversineKm(prev[prev.length - 1], point);
              setDistanceWalked((d) => d + added);
            }
            return [...prev, point];
          });
        }
      );
    })();

    timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);

    return () => {
      sub?.remove();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [walk]);

  async function handleComplete() {
    if (!walk || !userId) return;
    if (timerRef.current) clearInterval(timerRef.current);

    const { error } = await supabase.from('walks').insert({
      clerk_user_id: userId,
      shape: walk.shape,
      distance_km: distanceWalked,
      duration_seconds: duration,
      route: trackedCoords.length > 1
        ? `LINESTRING(${trackedCoords.map(([lat, lng]) => `${lng} ${lat}`).join(',')})`
        : null,
      completed: true,
    });

    if (!error) {
      clearWalk();
      router.replace('/(tabs)/history');
    }
  }

  if (!walk) return null;

  const progress =
    walk.distanceKm > 0
      ? Math.min(100, Math.round((distanceWalked / walk.distanceKm) * 100))
      : 0;

  const currentPos =
    trackedCoords.length > 0
      ? trackedCoords[trackedCoords.length - 1]
      : [walk.startLocation.lat, walk.startLocation.lng];

  return (
    <View className="flex-1">
      <MapboxGL.MapView style={{ flex: 1 }} styleURL={MapboxGL.StyleURL.Street} logoEnabled={false} attributionEnabled={false}>
        <MapboxGL.Camera
          zoomLevel={15}
          centerCoordinate={[currentPos[1], currentPos[0]]}
          animationMode="flyTo"
          animationDuration={500}
        />

        {/* Planned route */}
        <MapboxGL.ShapeSource
          id="planned-route"
          shape={{
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: walk.routeCoords },
            properties: {},
          }}
        >
          <MapboxGL.LineLayer
            id="planned-line"
            style={{ lineColor: 'rgba(91,110,245,0.4)', lineWidth: 3, lineDasharray: [2, 2] }}
          />
        </MapboxGL.ShapeSource>

        {/* Traced route so far */}
        {trackedCoords.length > 1 && (
          <MapboxGL.ShapeSource
            id="traced-route"
            shape={{
              type: 'Feature',
              geometry: {
                type: 'LineString',
                coordinates: trackedCoords.map(([lat, lng]) => [lng, lat]),
              },
              properties: {},
            }}
          >
            <MapboxGL.LineLayer
              id="traced-line"
              style={{ lineColor: '#E8445A', lineWidth: 3 }}
            />
          </MapboxGL.ShapeSource>
        )}

        {/* Current position */}
        <MapboxGL.PointAnnotation id="current-pos" coordinate={[currentPos[1], currentPos[0]]}>
          <View className="w-5 h-5 rounded-full bg-rose border-2 border-white" />
        </MapboxGL.PointAnnotation>
      </MapboxGL.MapView>

      {/* Stats overlay */}
      <SafeAreaView edges={['bottom']} className="absolute bottom-0 left-0 right-0">
        <View className="bg-white rounded-t-3xl px-5 pt-4 pb-6">
          <View className="flex-row justify-between mb-4">
            <View>
              <Text className="text-2xl font-bold text-ink">{distanceWalked.toFixed(2)} km</Text>
              <Text className="text-xs text-ink/40 uppercase tracking-wider">Distance</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-ink">{formatDuration(duration)}</Text>
              <Text className="text-xs text-ink/40 uppercase tracking-wider">Duration</Text>
            </View>
            <View className="items-end">
              <Text className="text-2xl font-bold text-ink">{progress}%</Text>
              <Text className="text-xs text-ink/40 uppercase tracking-wider">Complete</Text>
            </View>
          </View>

          {/* Progress bar */}
          <View className="h-2 bg-black/5 rounded-full mb-4 overflow-hidden">
            <View
              className="h-full bg-rose rounded-full"
              style={{ width: `${progress}%` }}
            />
          </View>

          <TouchableOpacity
            onPress={handleComplete}
            className="bg-rose rounded-2xl py-4 items-center"
          >
            <Text className="text-white font-bold text-base">Complete walk</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

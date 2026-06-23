import { useAuth } from '@clerk/clerk-expo';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapboxGL from '@rnmapbox/maps';
import { generateRoute } from '~/lib/api';
import { useWalkStore } from '~/lib/store';
import ShapeSelector from '~/components/ShapeSelector';
import type { ShapeType } from '~/lib/shapes';

MapboxGL.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_TOKEN!);

const DISTANCE_OPTIONS = [
  { label: '2 km', value: 2 },
  { label: '5 km', value: 5 },
  { label: '10 km', value: 10 },
];

export default function ExploreScreen() {
  const { getToken } = useAuth();
  const router = useRouter();
  const setWalk = useWalkStore((s) => s.setWalk);

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [shape, setShape] = useState<ShapeType>('heart');
  const [distanceKm, setDistanceKm] = useState(5);
  const [routeCoords, setRouteCoords] = useState<[number, number][] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission is required to generate routes.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
    })();
  }, []);

  async function handleGenerate() {
    if (!location) return;
    setLoading(true);
    setError('');
    setRouteCoords(null);

    try {
      const token = await getToken();
      const result = await generateRoute({
        lat: location.lat,
        lng: location.lng,
        distanceKm,
        shape,
        token: token!,
      });
      setRouteCoords(result.coordinates);
    } catch {
      setError('Could not generate route. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleStartWalk() {
    if (!routeCoords || !location) return;
    setWalk({
      shape,
      distanceKm,
      routeCoords,
      startLocation: location,
      startedAt: new Date().toISOString(),
    });
    router.push('/(tabs)/walk');
  }

  const cameraRef = useRef<MapboxGL.Camera>(null);

  return (
    <SafeAreaView className="flex-1 bg-ground" edges={['top']}>
      {/* Map */}
      <View className="flex-1">
        <MapboxGL.MapView
          style={{ flex: 1 }}
          styleURL={MapboxGL.StyleURL.Street}
          logoEnabled={false}
          attributionEnabled={false}
        >
          <MapboxGL.Camera
            ref={cameraRef}
            zoomLevel={14}
            centerCoordinate={
              location ? [location.lng, location.lat] : [0, 0]
            }
            animationMode="flyTo"
          />

          {location && (
            <MapboxGL.PointAnnotation
              id="user-location"
              coordinate={[location.lng, location.lat]}
            >
              <View className="w-4 h-4 rounded-full bg-rose border-2 border-white" />
            </MapboxGL.PointAnnotation>
          )}

          {routeCoords && (
            <MapboxGL.ShapeSource
              id="route"
              shape={{
                type: 'Feature',
                geometry: { type: 'LineString', coordinates: routeCoords },
                properties: {},
              }}
            >
              <MapboxGL.LineLayer
                id="route-line"
                style={{
                  lineColor: '#E8445A',
                  lineWidth: 3,
                  lineDasharray: [2, 1],
                }}
              />
            </MapboxGL.ShapeSource>
          )}
        </MapboxGL.MapView>
      </View>

      {/* Bottom sheet */}
      <View className="bg-white rounded-t-3xl shadow-lg px-5 pt-4 pb-6">
        <View className="w-10 h-1 rounded-full bg-black/10 mx-auto mb-4" />

        <Text className="text-xl font-bold text-ink mb-1">Plan your route</Text>
        <Text className="text-sm text-ink/50 mb-4">Pick a shape and distance, then generate.</Text>

        <ShapeSelector selected={shape} onSelect={setShape} />

        {/* Distance selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-4 mb-4"
          contentContainerClassName="gap-2"
        >
          {DISTANCE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setDistanceKm(opt.value)}
              className={`px-4 py-2 rounded-full border ${
                distanceKm === opt.value
                  ? 'bg-rose border-rose'
                  : 'bg-white border-black/10'
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  distanceKm === opt.value ? 'text-white' : 'text-ink/70'
                }`}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {error ? (
          <Text className="text-rose text-sm text-center mb-3">{error}</Text>
        ) : null}

        {routeCoords ? (
          <TouchableOpacity
            onPress={handleStartWalk}
            className="bg-rose rounded-2xl py-4 items-center"
          >
            <Text className="text-white font-bold text-base">Start walk</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleGenerate}
            disabled={loading || !location}
            className="bg-ink rounded-2xl py-4 items-center disabled:opacity-40"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-base">Generate route</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

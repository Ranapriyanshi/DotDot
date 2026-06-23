import { useAuth } from '@clerk/clerk-expo';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapboxGL from '@rnmapbox/maps';
import { supabase } from '~/lib/supabase';
import type { MemoryDot } from '~/lib/types';

export default function MemoriesScreen() {
  const { userId } = useAuth();
  const [dots, setDots] = useState<MemoryDot[]>([]);
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [addingDot, setAddingDot] = useState<{ lng: number; lat: number } | null>(null);
  const [dotTitle, setDotTitle] = useState('');
  const [dotNote, setDotNote] = useState('');

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation([loc.coords.longitude, loc.coords.latitude]);
      }
    })();
  }, []);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('memory_dots')
      .select('*')
      .eq('clerk_user_id', userId)
      .then(({ data }) => setDots((data as MemoryDot[]) ?? []));
  }, [userId]);

  async function saveDot() {
    if (!addingDot || !dotTitle.trim() || !userId) return;
    const { data } = await supabase
      .from('memory_dots')
      .insert({
        clerk_user_id: userId,
        title: dotTitle.trim(),
        note: dotNote.trim() || null,
        lng: addingDot.lng,
        lat: addingDot.lat,
      })
      .select()
      .single();

    if (data) setDots((prev) => [...prev, data as MemoryDot]);
    setAddingDot(null);
    setDotTitle('');
    setDotNote('');
  }

  return (
    <View className="flex-1">
      <MapboxGL.MapView
        style={{ flex: 1 }}
        styleURL={MapboxGL.StyleURL.Street}
        logoEnabled={false}
        attributionEnabled={false}
        onLongPress={(e) => {
          const [lng, lat] = e.geometry.coordinates;
          setAddingDot({ lng, lat });
        }}
      >
        {location && (
          <MapboxGL.Camera zoomLevel={13} centerCoordinate={location} />
        )}

        {dots.map((dot) => (
          <MapboxGL.PointAnnotation
            key={dot.id}
            id={`dot-${dot.id}`}
            coordinate={[dot.lng, dot.lat]}
          >
            <View className="w-8 h-8 rounded-full bg-rose items-center justify-center border-2 border-white">
              <Text className="text-white text-xs font-bold">·</Text>
            </View>
          </MapboxGL.PointAnnotation>
        ))}
      </MapboxGL.MapView>

      {/* Hint overlay */}
      <SafeAreaView edges={['top']} className="absolute top-0 left-0 right-0 pointer-events-none">
        <View className="mx-4 mt-4 bg-white/90 rounded-2xl px-4 py-3 backdrop-blur">
          <Text className="text-xs text-ink/50 text-center">Hold anywhere on the map to drop a memory dot</Text>
        </View>
      </SafeAreaView>

      {/* Add dot modal */}
      <Modal visible={!!addingDot} transparent animationType="slide">
        <View className="flex-1 justify-end">
          <View className="bg-white rounded-t-3xl px-5 pt-5 pb-10">
            <Text className="text-xl font-bold text-ink mb-4">New memory</Text>
            <TextInput
              className="bg-ground rounded-xl px-4 py-3 text-ink mb-3"
              placeholder="Give this place a name"
              value={dotTitle}
              onChangeText={setDotTitle}
            />
            <TextInput
              className="bg-ground rounded-xl px-4 py-3 text-ink mb-5 h-20"
              placeholder="Add a note (optional)"
              value={dotNote}
              onChangeText={setDotNote}
              multiline
              textAlignVertical="top"
            />
            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setAddingDot(null)}
                className="flex-1 bg-black/5 rounded-2xl py-4 items-center"
              >
                <Text className="font-semibold text-ink/60">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={saveDot}
                disabled={!dotTitle.trim()}
                className="flex-1 bg-rose rounded-2xl py-4 items-center disabled:opacity-40"
              >
                <Text className="font-bold text-white">Save dot</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

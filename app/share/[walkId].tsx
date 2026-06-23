import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Share, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import { supabase } from '~/lib/supabase';
import ShareCard from '~/components/ShareCard';
import type { Walk } from '~/lib/types';

export default function ShareScreen() {
  const { walkId } = useLocalSearchParams<{ walkId: string }>();
  const router = useRouter();
  const cardRef = useRef<ViewShot>(null);
  const [walk, setWalk] = useState<Walk | null>(null);

  useEffect(() => {
    supabase
      .from('walks')
      .select('*')
      .eq('id', walkId)
      .single()
      .then(({ data }) => setWalk(data as Walk));
  }, [walkId]);

  async function handleShare() {
    const uri = await cardRef.current?.capture?.();
    if (!uri) return;
    await Share.share({ url: uri, message: 'Made with DotDot ·○' });
  }

  if (!walk) return null;

  return (
    <SafeAreaView className="flex-1 bg-ground" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-5 py-3">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-rose font-semibold">← Back</Text>
        </TouchableOpacity>
      </View>

      <View className="flex-1 items-center justify-center px-6">
        <ViewShot ref={cardRef} options={{ format: 'png', quality: 1 }}>
          <ShareCard walk={walk} />
        </ViewShot>
      </View>

      <View className="px-5 pb-8 gap-3">
        <TouchableOpacity
          onPress={handleShare}
          className="bg-rose rounded-2xl py-4 items-center"
        >
          <Text className="text-white font-bold text-base">Share</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

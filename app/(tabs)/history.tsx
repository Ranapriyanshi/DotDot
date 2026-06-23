import { useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '~/lib/supabase';
import WalkCard from '~/components/WalkCard';
import type { Walk } from '~/lib/types';

export default function HistoryScreen() {
  const { userId } = useAuth();
  const router = useRouter();
  const [walks, setWalks] = useState<Walk[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    supabase
      .from('walks')
      .select('*')
      .eq('clerk_user_id', userId)
      .eq('completed', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setWalks((data as Walk[]) ?? []);
        setLoading(false);
      });
  }, [userId]);

  return (
    <SafeAreaView className="flex-1 bg-ground" edges={['top']}>
      <View className="px-5 pt-4 pb-3">
        <Text className="text-2xl font-bold text-ink">Your walks</Text>
        <Text className="text-sm text-ink/50">{walks.length} completed</Text>
      </View>

      <FlatList
        data={walks}
        keyExtractor={(item) => item.id}
        contentContainerClassName="px-5 gap-3 pb-8"
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => router.push(`/share/${item.id}`)}>
            <WalkCard walk={item} />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center pt-16">
              <Text className="text-4xl mb-3">♥</Text>
              <Text className="text-base font-semibold text-ink">No walks yet</Text>
              <Text className="text-sm text-ink/50 mt-1">Head to Explore to generate your first route.</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

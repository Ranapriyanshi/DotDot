import { Text, View } from 'react-native';
import type { Walk } from '~/lib/types';
import { SHAPES } from '~/lib/shapes';

function formatDuration(seconds: number | null) {
  if (!seconds) return '—';
  const m = Math.floor(seconds / 60);
  return `${m} min`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

interface Props {
  walk: Walk;
}

export default function WalkCard({ walk }: Props) {
  const shape = SHAPES.find((s) => s.id === walk.shape);

  return (
    <View className="bg-white rounded-2xl px-4 py-4 border border-black/5">
      <View className="flex-row items-center gap-3 mb-3">
        <View className="w-10 h-10 rounded-full bg-rose/10 items-center justify-center">
          <Text className="text-lg">{shape?.emoji ?? '·'}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-base font-bold text-ink">{shape?.label ?? walk.shape} walk</Text>
          <Text className="text-xs text-ink/40">{formatDate(walk.created_at)}</Text>
        </View>
      </View>

      <View className="flex-row gap-4">
        <View>
          <Text className="text-lg font-bold text-ink">{walk.distance_km.toFixed(2)}</Text>
          <Text className="text-xs text-ink/40 uppercase tracking-wider">km</Text>
        </View>
        <View>
          <Text className="text-lg font-bold text-ink">{formatDuration(walk.duration_seconds)}</Text>
          <Text className="text-xs text-ink/40 uppercase tracking-wider">duration</Text>
        </View>
      </View>
    </View>
  );
}

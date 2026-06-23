import { Text, View } from 'react-native';
import type { Walk } from '~/lib/types';
import { SHAPES } from '~/lib/shapes';

function formatDuration(seconds: number | null) {
  if (!seconds) return '—';
  const m = Math.floor(seconds / 60);
  return `${m} minutes`;
}

interface Props {
  walk: Walk;
}

export default function ShareCard({ walk }: Props) {
  const shape = SHAPES.find((s) => s.id === walk.shape);

  return (
    <View
      style={{
        width: 320,
        backgroundColor: '#16172A',
        borderRadius: 24,
        padding: 28,
      }}
    >
      {/* Shape mark */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 48, color: '#E8445A' }}>{shape?.emoji}</Text>
      </View>

      {/* Headline */}
      <Text
        style={{
          fontSize: 26,
          fontWeight: '800',
          color: '#FFFFFF',
          letterSpacing: -0.5,
          marginBottom: 4,
        }}
      >
        {shape?.label} completed
      </Text>

      {/* Stats */}
      <View style={{ flexDirection: 'row', gap: 20, marginTop: 16, marginBottom: 20 }}>
        <View>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#FFFFFF' }}>
            {walk.distance_km.toFixed(1)} km
          </Text>
          <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: 1 }}>
            Distance
          </Text>
        </View>
        <View>
          <Text style={{ fontSize: 22, fontWeight: '700', color: '#FFFFFF' }}>
            {formatDuration(walk.duration_seconds)}
          </Text>
          <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: 1 }}>
            Duration
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', paddingTop: 16, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#E8445A' }} />
        <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', fontWeight: '600' }}>
          Made with DotDot
        </Text>
      </View>
    </View>
  );
}

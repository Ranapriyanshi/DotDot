import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SHAPES, type ShapeType } from '~/lib/shapes';

interface Props {
  selected: ShapeType;
  onSelect: (shape: ShapeType) => void;
}

export default function ShapeSelector({ selected, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
    >
      {SHAPES.map((s) => (
        <TouchableOpacity
          key={s.id}
          onPress={() => onSelect(s.id)}
          className={`items-center px-3 py-2 rounded-2xl border ${
            selected === s.id
              ? 'bg-rose/10 border-rose'
              : 'bg-white border-black/8'
          }`}
        >
          <Text className={`text-2xl mb-1 ${selected === s.id ? 'opacity-100' : 'opacity-50'}`}>
            {s.emoji}
          </Text>
          <Text
            className={`text-xs font-semibold ${
              selected === s.id ? 'text-rose' : 'text-ink/50'
            }`}
          >
            {s.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

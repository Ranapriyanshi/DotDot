export type ShapeType = 'heart' | 'circle' | 'infinity' | 'star' | 'triangle' | 'square';

export const SHAPES: { id: ShapeType; label: string; emoji: string }[] = [
  { id: 'heart', label: 'Heart', emoji: '♥' },
  { id: 'circle', label: 'Circle', emoji: '○' },
  { id: 'infinity', label: 'Infinity', emoji: '∞' },
  { id: 'star', label: 'Star', emoji: '★' },
  { id: 'triangle', label: 'Triangle', emoji: '△' },
  { id: 'square', label: 'Square', emoji: '□' },
];

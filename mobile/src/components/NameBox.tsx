import { type ComponentProps } from 'react';
import { type ViewStyle } from 'react-native';
import Card from '@/ui/Card';
import { nameMiddle, nameTone } from '@/lib/palette';

export default function NameBox({ palette, marked = false, middle = false, style, ...card }: Omit<ComponentProps<typeof Card>, 'node' | 'outline' | 'picked' | 'style'> & { marked?: boolean; middle?: boolean; style?: ViewStyle }) {
  return <Card {...card} palette={palette} node outline={marked ? palette.green : 'transparent'} style={[{ backgroundColor: middle ? nameMiddle(palette) : nameTone(palette, 'nameTap') }, style]} />;
}

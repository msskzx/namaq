import { type ComponentProps } from 'react';
import { type ViewStyle } from 'react-native';
import Card from '@/ui/Card';
import { nameTone } from '@/lib/palette';

export default function NameBox({ palette, marked = false, style, ...card }: Omit<ComponentProps<typeof Card>, 'node' | 'outline' | 'picked' | 'style'> & { marked?: boolean; style?: ViewStyle }) {
  return <Card {...card} palette={palette} node outline={marked ? palette.green : 'transparent'} style={[{ backgroundColor: nameTone(palette, 'nameTap') }, style]} />;
}

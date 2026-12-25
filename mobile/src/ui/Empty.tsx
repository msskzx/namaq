import { View } from 'react-native';
import Button from '@/ui/Button';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

export default function Empty({ text, palette, next }: { text: string; palette: Palette; next?: Pick<React.ComponentProps<typeof Button>, 'label' | 'Icon' | 'onPress'> }) {
  const line = <Text style={{ padding: 24, color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'center' }}>{text}</Text>;
  return next ? <View style={{ alignItems: 'center' }}>{line}<Button {...next} /></View> : line;
}

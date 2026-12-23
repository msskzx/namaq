import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Text } from '@/ui/Text';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';

const NAME = { fontSize: 15, textAlign: 'center' } as const;
const PAD = 13;
type Look = ComponentProps<typeof Animated.View>['style'];

export function PillSizer({ names }: { names: readonly string[] }) {
  return (
    <View pointerEvents="none" aria-hidden style={{ height: 0, overflow: 'hidden', opacity: 0 }}>
      {names.map(name => <View key={name} style={{ paddingHorizontal: PAD }}><Text style={NAME}>{name}</Text></View>)}
    </View>
  );
}

export default function NamePill({ name, palette, place, fill }: { name: string; palette: Palette; place?: Look; fill?: Look }) {
  return (
    <Animated.View pointerEvents="none" style={[{ borderRadius: 999, borderWidth: 1, borderColor: palette.green, backgroundColor: palette.paperDeep, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, place]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bandTone(palette, 'saved') }, fill]} />
      <Text numberOfLines={1} style={{ ...NAME, color: palette.ink }}>{name}</Text>
    </Animated.View>
  );
}

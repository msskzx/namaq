import { useContext } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { PAGE_GUTTER, usePalette } from '@/lib/theme';
import { SharedPicture } from '@/ui/cardContext';
import { BUTTON_CORNER } from '@/ui/Button';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { fillStyle } from '@/ui/fillStyle';

export const CARD_STRIP = 52;
const FILL_MARGIN = 4;
const FILL = { marginVertical: FILL_MARGIN, marginHorizontal: PAGE_GUTTER, minHeight: CARD_STRIP - 2 * FILL_MARGIN, borderRadius: BUTTON_CORNER };

export default function CardStrip({ label, children }: { label?: string; children: React.ReactNode }) {
  const palette = usePalette();
  if (useContext(SharedPicture)) return <View style={{ height: PAGE_GUTTER }} />;
  return (
    <View accessibilityRole={label ? 'toolbar' : undefined} accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'stretch', justifyContent: 'space-around', minHeight: CARD_STRIP, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.rule }}>
      {children}
    </View>
  );
}

export function StripHalf({ Icon, name, label, color, onColor = color, on, filled = false, onPress }: { Icon: (props: LucideProps) => React.ReactNode; name: string; label: string;
  color: string; onColor?: string; on: boolean; filled?: boolean; onPress: () => void }) {
  const palette = usePalette();
  const tone = filled ? palette.onAccent : on ? onColor : color;
  const words = tone === palette.accent ? palette.ink : tone;
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }}
      style={({ pressed }) => ({ flex: 1, minHeight: CARD_STRIP, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: pressed ? 0.6 : 1, ...(filled && { ...fillStyle(palette, true), ...FILL }) })}>
      <Text style={{ fontSize: 17, color: words, fontWeight: on ? '700' : '400' }}>{name}</Text>
      <Icon size={20} color={tone} strokeWidth={on ? 2.25 : 2} />
    </Tap>
  );
}

import type { ViewStyle } from 'react-native';
import { hereTones } from '../lib/marks';
import type { Palette } from '../lib/theme';

export const HERE_EDGE = 3;
export const HERE_SAID = 'أنت هنا';

export function hereRow(palette: Palette, here: boolean, { padding, label }: { padding: number; label: string }) {
  const { band, edge } = hereTones(palette);
  const style: ViewStyle = { paddingEnd: padding, paddingStart: padding - HERE_EDGE, borderStartWidth: HERE_EDGE, borderStartColor: here ? edge : 'transparent', backgroundColor: here ? band : 'transparent' };
  return { style, accessibilityLabel: here ? `${label}، ${HERE_SAID}` : label };
}

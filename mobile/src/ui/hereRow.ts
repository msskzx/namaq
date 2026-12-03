import type { ViewStyle } from 'react-native';
import { hereTones } from '@/lib/marks';
import type { Palette } from '@/lib/theme';

export const HERE_EDGE = 3;

export function hereRow(palette: Palette, here: boolean, padding: number): ViewStyle {
  if (!here) return {};
  const { band, edge } = hereTones(palette);
  return { backgroundColor: band, borderRightWidth: HERE_EDGE, borderRightColor: edge, paddingRight: padding - HERE_EDGE };
}

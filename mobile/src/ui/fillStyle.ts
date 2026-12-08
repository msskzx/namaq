import type { ViewStyle } from 'react-native';
import { FILL_EDGE } from '@/lib/palette';
import type { Palette } from '@/lib/theme';

export function fillStyle(palette: Palette, on: boolean): ViewStyle {
  return { borderWidth: 1, borderColor: on ? palette[FILL_EDGE] : 'transparent', backgroundColor: on ? palette.accentFill : 'transparent' };
}

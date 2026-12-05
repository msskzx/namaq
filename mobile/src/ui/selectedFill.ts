import type { ViewStyle } from 'react-native';
import { SELECTED_EDGE } from '@/lib/palette';
import type { Palette } from '@/lib/theme';

export function selectedFill(palette: Palette, on: boolean): ViewStyle {
  return { borderWidth: 1, borderColor: on ? palette[SELECTED_EDGE] : 'transparent', backgroundColor: on ? palette.accentFill : 'transparent' };
}

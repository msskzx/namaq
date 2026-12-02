import { View } from 'react-native';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';

const SAVED_CIRCLE = 0.86;

export default function SavedCircle({ size, palette }: { size: number; palette: Palette }) {
  return <View pointerEvents="none" style={{ position: 'absolute', width: size * SAVED_CIRCLE, height: size * SAVED_CIRCLE, borderRadius: size, backgroundColor: bandTone(palette, 'saved') }} />;
}

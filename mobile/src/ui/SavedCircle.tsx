import { useWindowDimensions, View } from 'react-native';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';

const SAVED_CIRCLE = 0.86;

export default function SavedCircle({ size, palette }: { size: number; palette: Palette }) {
  const across = size * useWindowDimensions().fontScale * SAVED_CIRCLE;
  return <View pointerEvents="none" style={{ position: 'absolute', width: across, height: across, borderRadius: across, backgroundColor: bandTone(palette, 'saved') }} />;
}

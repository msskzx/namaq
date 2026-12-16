import { View } from 'react-native';
import GalaxyArt from './GalaxyArt';

export default function MercyGalaxy({ width, height, moving }: { width: number; height: number; moving: boolean }) {
  return (
    <View style={{ width, height }} accessible accessibilityRole="image" accessibilityLabel="رسم لمجرة حلزونية ذات ذراعين تدور">
      <GalaxyArt width={width} height={height} moving={moving} />
    </View>
  );
}

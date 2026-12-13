import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import type { Palette } from '@/lib/theme';

export default function ProgressBar({ share, label, palette }: { share: number; label: string; palette: Palette }) {
  const percent = Math.round(Math.min(1, Math.max(0, share)) * 100);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: percent, text: `${num(percent)}٪` }}
      style={{ height: 8, borderRadius: 4, backgroundColor: palette.rule, overflow: 'hidden', flexDirection: 'row' }}>
      <View style={{ width: `${percent}%`, backgroundColor: palette.accent }} />
    </View>
  );
}

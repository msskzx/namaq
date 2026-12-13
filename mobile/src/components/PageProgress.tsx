import { View } from 'react-native';
import { Text } from '@/ui/Text';
import UnderBar from '@/ui/UnderBar';
import { num } from '@shared/quran/arabicNumber';
import type { Palette } from '@/lib/theme';

export const PAGE_PROGRESS = 18;

export default function PageProgress({ at: shown, count, label, under = 0, palette }: { at: number; count: number; label: string; under?: number; palette: Palette }) {
  if (count < 2) return null;
  return (
    <UnderBar leaves at={under}>
      <View accessible accessibilityLabel={`${label} ${num(shown)} من ${num(count)}`} style={{ height: PAGE_PROGRESS }}>
        <View style={{ height: 2, backgroundColor: palette.rule }}>
          <View style={{ height: 2, width: `${(shown / count) * 100}%`, alignSelf: 'flex-start', backgroundColor: palette.muted }} />
        </View>
        <Text style={{ alignSelf: 'flex-end', paddingHorizontal: 12, paddingTop: 2, color: palette.muted, fontSize: 11, lineHeight: 14 }}>{num(shown)} من {num(count)}</Text>
      </View>
    </UnderBar>
  );
}

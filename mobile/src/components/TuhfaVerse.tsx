import { View, type LayoutChangeEvent } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { type NumberedVerse } from '@shared/tajwid/poem';
import { tuhfaHalves, tuhfaLabel } from '@shared/tajwid/tuhfaText';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import { type Palette } from '@/lib/theme';

function TuhfaVerse({ verse, marked, rule, palette, onLayout }: { verse: NumberedVerse; marked: boolean; rule: boolean; palette: Palette; onLayout?: (event: LayoutChangeEvent) => void }) {
  const [first, second] = tuhfaHalves(verse);
  const style = { color: palette.ink, fontSize: 18, lineHeight: 32 };
  return (
    <View accessible accessibilityLabel={tuhfaLabel(verse)} onLayout={onLayout}
      style={{ flexDirection: 'row', gap: 10, paddingVertical: 6, borderBottomWidth: rule ? 1 : 0, borderColor: `${palette.rule}40`, borderRadius: 8, backgroundColor: marked ? palette.paperDeep : 'transparent' }}>
      <Text style={{ width: 22, color: palette.muted, fontSize: 13, paddingTop: 6, textAlign: 'right' }}>{num(verse.number)}</Text>
      <View style={{ flex: 1 }}>
        <Preserved passage={first} quran={palette.quote} selectable={false} style={{ ...style, textAlign: 'right' }} />
        <Preserved passage={second} quran={palette.quote} selectable={false} style={{ ...style, textAlign: 'left' }} />
      </View>
    </View>
  );
}

export function TuhfaVerses({ verses, marked, palette, onLayout }: { verses: readonly NumberedVerse[]; marked?: number; palette: Palette;
  onLayout?: (verse: number, event: LayoutChangeEvent) => void }) {
  return verses.map((verse, i) => (
    <TuhfaVerse key={verse.number} verse={verse} marked={verse.number === marked} rule={i < verses.length - 1} palette={palette}
      onLayout={onLayout ? event => onLayout(verse.number, event) : undefined} />
  ));
}

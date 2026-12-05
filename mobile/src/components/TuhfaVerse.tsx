import { View, type LayoutChangeEvent } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { type NumberedVerse } from '@shared/tajwid/poem';
import { Text } from '@/ui/Text';
import { type Palette } from '@/lib/theme';

export function TuhfaVerse({ verse, marked, palette, onLayout }: { verse: NumberedVerse; marked: boolean; palette: Palette; onLayout?: (event: LayoutChangeEvent) => void }) {
  return (
    <View accessible accessibilityLabel={`${num(verse.number)}: ${verse.first}، ${verse.second}`} onLayout={onLayout}
      style={{ flexDirection: 'row', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderColor: `${palette.rule}40`, borderRadius: 8, backgroundColor: marked ? palette.paperDeep : 'transparent' }}>
      <Text style={{ width: 22, color: palette.muted, fontSize: 13, paddingTop: 6, textAlign: 'right' }}>{num(verse.number)}</Text>
      <View style={{ flex: 1 }}>
        <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' }}>{verse.first}</Text>
        <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'left' }}>{verse.second}</Text>
      </View>
    </View>
  );
}

import { View } from 'react-native';
import RowScroll from '@/ui/RowScroll';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { CARD } from '@/lib/theme';
import type { Palette } from '@/lib/theme';

export default function SectionBar({ titles, label, palette, onPress }: { titles: readonly string[]; label: string; palette: Palette; onPress: (title: string) => void }) {
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={label} style={{ borderRadius: CARD.borderRadius, borderWidth: 1, borderColor: palette.rule, overflow: 'hidden' }}>
      <RowScroll gap={0} bleed={0}>
        {titles.map((title, i) => (
          <Tap key={title} accessibilityRole="button" accessibilityLabel={title} onPress={() => onPress(title)}
            style={({ pressed }) => ({ flexGrow: 1, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center', opacity: pressed ? 0.6 : 1 })}>
            {i > 0 && <View style={{ position: 'absolute', right: 0, top: 13, bottom: 13, width: 1, backgroundColor: palette.rule, opacity: 0.6 }} />}
            <Text style={{ color: palette.ink, fontSize: 14, paddingHorizontal: 5 }}>{title}</Text>
          </Tap>
        ))}
      </RowScroll>
    </View>
  );
}

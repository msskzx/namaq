import { useState } from 'react';
import { View } from 'react-native';
import RowScroll from '@/ui/RowScroll';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { fillStyle } from '@/ui/fillStyle';
import { CARD } from '@/lib/theme';
import type { Palette } from '@/lib/theme';

const INSET = 3;

export default function SectionBar({ titles, on, label, palette, onPress }: { titles: readonly string[]; on?: string; label: string; palette: Palette; onPress: (title: string) => void }) {
  const [widths, setWidths] = useState<Record<string, number>>({});
  const picks = on !== undefined;
  const at = picks ? titles.indexOf(on) : -1;
  const measured = at >= 0 && titles.slice(0, at + 1).every(title => widths[title]);
  const keep = measured ? { from: titles.slice(0, at).reduce((sum, title) => sum + widths[title], 0), width: widths[titles[at]] } : undefined;
  return (
    <View accessibilityRole={picks ? 'tablist' : 'toolbar'} accessibilityLabel={label} style={{ borderRadius: CARD.borderRadius, borderWidth: 1, borderColor: palette.rule, overflow: 'hidden' }}>
      <RowScroll gap={0} bleed={0} keep={keep}>
        {titles.map((title, i) => {
          const open = i === at;
          return (
            <Tap key={title} accessibilityRole={picks ? 'tab' : 'button'} accessibilityLabel={title} accessibilityState={picks ? { selected: open } : undefined} aria-selected={picks ? open : undefined} onPress={() => onPress(title)}
              onLayout={picks ? event => { const { width } = event.nativeEvent.layout; setWidths(was => (was[title] === width ? was : { ...was, [title]: width })); } : undefined}
              style={({ pressed }) => ({ flexGrow: 1, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center', opacity: pressed && !open ? 0.6 : 1 })}>
              {open && <View style={{ position: 'absolute', top: INSET, bottom: INSET, left: INSET, right: INSET, borderRadius: CARD.borderRadius - INSET, ...fillStyle(palette, true) }} />}
              {i > 0 && !open && i - 1 !== at && <View style={{ position: 'absolute', right: 0, top: 13, bottom: 13, width: 1, backgroundColor: palette.rule, opacity: 0.6 }} />}
              <Text style={{ color: open ? palette.onAccent : palette.ink, fontSize: picks ? 15 : 14, paddingHorizontal: picks ? 13 : 5 }}>{title}</Text>
            </Tap>
          );
        })}
      </RowScroll>
    </View>
  );
}

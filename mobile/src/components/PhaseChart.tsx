import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Text } from '@/ui/Text';
import { FadeEdge } from '@/ui/FadeCut';
import { counted, num } from '@shared/quran/arabicNumber';
import { phasePlaces, type EventView } from '@shared/quran/prophets/story';
import type { Palette } from '@/lib/theme';
import { groupColor } from './StoryMap';
import { HoldTabSwipe } from '@/ui/TabSwipe';

const ROW = 48;
const HEAD = 34;
const COLUMN = 76;
const DOT = 30;
const TITLES = 0.42;
const FADE = 36;

export default function PhaseChart({ events, phase, palette }: { events: EventView[]; phase: number; palette: Palette }) {
  const { rows, surahs } = phasePlaces(events, phase);
  const sideways = useRef<ComponentRef<typeof ScrollView>>(null);
  const tone = groupColor(palette, phase);
  const [box, setBox] = useState(0);
  const [seenAll, setSeenAll] = useState(false);
  const line = { borderBottomWidth: 1, borderColor: palette.rule };
  const overflows = box > 0 && surahs.length * COLUMN > box;
  const column = overflows ? box / (Math.max(2, Math.floor(box / COLUMN)) - 0.5) : COLUMN;
  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ flexBasis: `${TITLES * 100}%` }}>
        <View style={[{ height: HEAD }, line]} />
        {rows.map((row, r) => (
          <View key={row.event.n} style={[{ height: ROW, justifyContent: 'center', paddingHorizontal: 12 }, r < rows.length - 1 && line]}>
            <Text numberOfLines={2} style={{ color: palette.ink, fontSize: 15, lineHeight: 20, textAlign: 'right' }}>{row.event.title}</Text>
          </View>
        ))}
      </View>
      <View style={{ flex: 1 }}>
      <HoldTabSwipe style={{ flex: 1 }}>
        <ScrollView ref={sideways} horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1, direction: 'ltr' }} scrollEventThrottle={32}
          onLayout={event => setBox(event.nativeEvent.layout.width)} onScroll={event => setSeenAll(event.nativeEvent.contentOffset.x <= 4)}
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} onContentSizeChange={() => sideways.current?.scrollToEnd({ animated: false })}>
          <View style={{ flexDirection: 'row-reverse' }}>
            {surahs.map(({ surah, name }) => (
              <View key={surah} style={{ width: column }}>
                <View style={[{ height: HEAD, justifyContent: 'center' }, line]}>
                  <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 14, textAlign: 'center' }}>{name}</Text>
                </View>
                {rows.map((row, r) => {
                  const count = row.counts.get(surah);
                  return (
                    <View key={row.event.n} accessible={!!count} accessibilityLabel={count ? `${row.event.title}، ${name}، ${counted(count, ['آية', 'آيتان', 'آيات'])}` : undefined}
                      style={[{ height: ROW, alignItems: 'center', justifyContent: 'center' }, r < rows.length - 1 && line]}>
                      {count !== undefined && <>
                        <Svg width={DOT} height={DOT} style={{ position: 'absolute' }}><Circle cx={DOT / 2} cy={DOT / 2} r={DOT / 2 - 1.5} stroke={tone} strokeWidth={2} fill="none" /></Svg>
                        <Text style={{ color: palette.ink, fontSize: 15 }}>{num(count)}</Text>
                      </>}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </HoldTabSwipe>
      {overflows && !seenAll && <FadeEdge side="left" height={FADE} palette={palette} />}
      </View>
    </View>
  );
}

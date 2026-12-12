import { useRef, useState, type ComponentRef } from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { counted } from '@shared/quran/arabicNumber';
import { dotSize, type EventView, type StoryMap as StoryMapData } from '@shared/quran/prophets/story';
import type { Palette } from '@/lib/theme';
import { HoldTabSwipe } from '@/ui/TabSwipe';

export const groupColor = (palette: Palette, phase: number) => palette.phases[phase % palette.phases.length];

const COLUMN = 66;
const ROW = 48;
const HEAD = 40;
const PHASE = 30;
const TITLES = 184;
const BAR = 4;
const SMALLEST = 7;
const LARGEST = 26;

export default function StoryMap({ map, events, phases, picked, onPick, onTitle, palette, at }: {
  map: StoryMapData;
  events: EventView[];
  phases: readonly string[];
  picked?: { event: number; surah?: number };
  onPick: (event: number, surah: number) => void;
  onTitle: (event: number) => void;
  palette: Palette;
  at?: number;
}) {
  const groups = phases.map((name, phase) => ({ name, phase, events: events.map((e, i) => ({ e, i })).filter(({ e }) => e.phase === phase) }))
    .filter(g => g.events.length > 0 && (at === undefined || g.phase === at));
  const shown = new Set(groups.flatMap(g => g.events.flatMap(({ i }) => map.places[i].map(p => p.surah))));
  const surahs = at === undefined ? map.surahs : map.surahs.filter(s => shown.has(s.surah));
  const column = new Map(surahs.map((s, k) => [s.surah, k]));
  const wide = surahs.length * COLUMN;
  const rule = { borderTopWidth: 1, borderColor: `${palette.rule}55` };
  const sideways = useRef<ComponentRef<typeof ScrollView>>(null);
  const [more, setMore] = useState(false);
  const box = useRef(0);
  const start = () => {
    const k = picked?.surah === undefined ? undefined : column.get(picked.surah);
    const x = k === undefined ? wide - box.current : Math.min(wide - box.current, wide - (k + 1) * COLUMN - box.current / 2 + COLUMN / 2);
    sideways.current?.scrollTo({ x: Math.max(0, x), animated: false });
    setMore(x > 4);
  };
  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ width: TITLES }}>
        <View style={{ height: HEAD }} />
        {groups.map(g => (
          <View key={g.name} style={{ flexDirection: 'row' }}>
            <View style={{ width: BAR, borderRadius: BAR / 2, marginVertical: 6, marginStart: 12, backgroundColor: groupColor(palette, g.phase) }} />
            <View style={{ flex: 1 }}>
              <View style={{ height: PHASE, justifyContent: 'flex-end', paddingStart: 8, paddingBottom: 4 }}>
                <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{g.name}</Text>
              </View>
              {g.events.map(({ e, i }) => (
                <Tap key={e.n} onPress={() => onTitle(i)} accessibilityRole="button" accessibilityLabel={e.title}
                  style={[{ height: ROW, justifyContent: 'center', paddingStart: 8, paddingEnd: 4 }, rule]}>
                  <Text numberOfLines={2} style={{ color: palette.ink, fontWeight: picked?.event === i ? '700' : 'normal', fontSize: 15, lineHeight: 20, textAlign: 'right' }}>{e.title}</Text>
                </Tap>
              ))}
            </View>
          </View>
        ))}
      </View>
      <View style={{ flex: 1 }}>
        <HoldTabSwipe style={{ flex: 1 }}>
          <ScrollView ref={sideways} horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1, direction: 'ltr' }} scrollEventThrottle={32}
            onLayout={e => { box.current = e.nativeEvent.layout.width; start(); }}
            onContentSizeChange={() => { if (box.current) start(); }}
            onScroll={e => setMore(e.nativeEvent.contentOffset.x > 4)}
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}>
            <View style={{ width: wide }}>
              <View style={{ height: HEAD }}>
                {surahs.map(({ surah, name }, k) => (
                  <View key={surah} style={{ position: 'absolute', right: k * COLUMN, width: COLUMN, bottom: 6, alignItems: 'center' }}>
                    <Text numberOfLines={1} style={{ color: palette.ink, fontSize: 14 }}>{name}</Text>
                  </View>
                ))}
              </View>
              {groups.map(g => (
                <View key={g.name} style={{ paddingTop: PHASE }}>
                  {g.events.map(({ e, i }) => (
                    <View key={e.n} style={[{ height: ROW }, rule]}>
                      {map.places[i].map(here => {
                        const k = column.get(here.surah);
                        if (k === undefined) return null;
                        const size = dotSize(here.count, map.most, SMALLEST, LARGEST);
                        const on = picked?.event === i && picked.surah === here.surah;
                        return (
                          <Tap key={here.surah} onPress={() => onPick(i, here.surah)} accessibilityRole="button" accessibilityState={{ selected: on }}
                            accessibilityLabel={`${e.title}، ${here.name}، ${counted(here.count, ['آية', 'آيتان', 'آيات'])}`}
                            style={{ position: 'absolute', right: k * COLUMN, width: COLUMN, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                            <View style={{ width: size + (on ? 8 : 0), height: size + (on ? 8 : 0), borderRadius: 99, borderWidth: on ? 2.5 : 0, borderColor: palette.ink, alignItems: 'center', justifyContent: 'center' }}>
                              <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: groupColor(palette, g.phase) }} />
                            </View>
                          </Tap>
                        );
                      })}
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>
        </HoldTabSwipe>
        {more && <Svg pointerEvents="none" width={36} height="100%" style={{ position: 'absolute', left: 0, top: 0, bottom: 0 }}>
          <Defs><LinearGradient id="more" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={palette.paper} stopOpacity={1} /><Stop offset="1" stopColor={palette.paper} stopOpacity={0} /></LinearGradient></Defs>
          <Rect x="0" y="0" width="36" height="100%" fill="url(#more)" />
        </Svg>}
      </View>
    </View>
  );
}

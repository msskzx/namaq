import { useState } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import RowScroll from '@/ui/RowScroll';
import { Tap } from '@/ui/Tap';
import { MovingText, Text } from '@/ui/Text';
import { fillStyle } from '@/ui/fillStyle';
import { CARD } from '@/lib/theme';
import type { Palette } from '@/lib/theme';

const INSET = 3;
const PILL = { position: 'absolute', top: INSET, bottom: INSET, borderRadius: CARD.borderRadius - INSET } as const;

export default function SectionBar({ titles, names = titles, words = titles, on, progress, label, palette, onPress }: { titles: readonly string[]; names?: readonly string[]; words?: readonly string[]; on?: string | readonly string[]; progress?: SharedValue<number>; label: string; palette: Palette; onPress: (title: string) => void }) {
  const [boxes, setBoxes] = useState<Record<string, { x: number; width: number }>>({});
  const picks = on !== undefined;
  const many = Array.isArray(on);
  const isOn = (title: string | undefined) => (many ? on.includes(title) : on === title);
  const at = picks ? titles.findIndex(isOn) : -1;
  const measured = at >= 0 && titles.slice(0, at + 1).every(title => boxes[title]);
  const keep = measured ? { from: titles.slice(0, at).reduce((sum, title) => sum + boxes[title].width, 0), width: boxes[titles[at]].width } : undefined;
  const slides = progress && titles.length > 1 && titles.every(title => boxes[title]) ? progress : undefined;
  return (
    <View accessibilityRole={picks && !many ? 'tablist' : 'toolbar'} accessibilityLabel={label} style={{ borderRadius: CARD.borderRadius, borderWidth: 1, borderColor: palette.rule, overflow: 'hidden' }}>
      <RowScroll gap={0} bleed={0} keep={keep}>
        {slides && <SlidingPill progress={slides} boxes={titles.map(title => boxes[title])} palette={palette} />}
        {titles.map((title, i) => {
          const open = picks && isOn(title);
          return (
            <Tap key={title} accessibilityRole={many ? 'checkbox' : picks ? 'tab' : 'button'} accessibilityLabel={names[i]} accessibilityState={many ? { checked: open } : picks ? { selected: open } : undefined} aria-selected={picks && !many ? open : undefined} onPress={() => onPress(title)}
              onLayout={picks ? event => { const { x, width } = event.nativeEvent.layout; setBoxes(was => (was[title]?.x === x && was[title].width === width ? was : { ...was, [title]: { x, width } })); } : undefined}
              style={({ pressed }) => ({ flexGrow: 1, minWidth: 44, minHeight: 44, justifyContent: 'center', alignItems: 'center', opacity: pressed && !open ? 0.6 : 1 })}>
              {open && !slides && <View style={{ ...PILL, left: INSET, right: INSET, ...fillStyle(palette, true) }} />}
              {i > 0 && !open && !(picks && isOn(titles[i - 1])) && <View style={{ position: 'absolute', right: 0, top: 13, bottom: 13, width: 1, backgroundColor: palette.rule, opacity: 0.6 }} />}
              {slides ? <SlidingName title={title} index={i} progress={slides} palette={palette} />
                : <Text style={{ color: open ? palette.onAccent : palette.ink, fontSize: picks ? 15 : 14, paddingHorizontal: picks ? 11 : 5 }}>{words[i]}</Text>}
            </Tap>
          );
        })}
      </RowScroll>
    </View>
  );
}

function SlidingPill({ progress, boxes, palette }: { progress: SharedValue<number>; boxes: { x: number; width: number }[]; palette: Palette }) {
  const stops = boxes.map((_, i) => i);
  const lefts = boxes.map(box => box.x + INSET);
  const wide = boxes.map(box => box.width - 2 * INSET);
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(progress.get(), stops, lefts, 'clamp') }], width: interpolate(progress.get(), stops, wide, 'clamp') }));
  return <Animated.View testID="sliding-pill" pointerEvents="none" style={[PILL, { left: 0 }, fillStyle(palette, true), moving]} />;
}

function SlidingName({ title, index, progress, palette }: { title: string; index: number; progress: SharedValue<number>; palette: Palette }) {
  const { onAccent, ink } = palette;
  const moving = useAnimatedStyle(() => ({ color: interpolateColor(Math.min(1, Math.abs(progress.get() - index)), [0, 1], [onAccent, ink]) }));
  return <MovingText style={{ fontSize: 15, paddingHorizontal: 11 }} moving={moving}>{title}</MovingText>;
}

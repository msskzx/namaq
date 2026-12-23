import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { SHOW } from '@/ui/motion';
import type { LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';
import type { Palette } from '@/lib/theme';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { HoldTabSwipe } from '@/ui/TabSwipe';
import { FadeEdge } from '@/ui/FadeCut';

const EDGE = 56;

export default function StripTabs({ labels, names, icons, at, onPick, progress, palette }: {
  labels: string[];
  names?: string[];
  icons?: ((props: LucideProps) => React.ReactNode)[];
  at: number; onPick: (index: number) => void; progress?: SharedValue<number>; palette: Palette;
}) {
  const row = useRef<ComponentRef<typeof ScrollView>>(null);
  const centres = useRef<number[]>([]);
  const [width, setWidth] = useState(0);
  const [wide, setWide] = useState(0);
  const [offset, setOffset] = useState(0);
  const [boxes, setBoxes] = useState<Record<number, { x: number; width: number }>>({});
  const placed = useRef(false);
  const reduced = useReducedMotion();
  const lineAt = useSharedValue(0);
  const lineWide = useSharedValue(0);
  const box = boxes[at];
  useOnChange([at, box?.x, box?.width, reduced], () => {
    if (!box) return;
    const move = placed.current && !reduced;
    placed.current = true;
    lineAt.set(move ? withTiming(box.x, SHOW) : box.x);
    lineWide.set(move ? withTiming(box.width, SHOW) : box.width);
  });
  const laid = labels.map((_, i) => boxes[i]);
  const stops = progress && laid.length > 1 && laid.every(Boolean) ? { at: laid.map((_, i) => i), x: laid.map(each => each.x), width: laid.map(each => each.width) } : undefined;
  const line = useAnimatedStyle(() => (progress && stops
    ? { transform: [{ translateX: interpolate(progress.get(), stops.at, stops.x, 'clamp') }], width: interpolate(progress.get(), stops.at, stops.width, 'clamp') }
    : { transform: [{ translateX: lineAt.get() }], width: lineWide.get() }));
  const show = (i: number, animated = true) => {
    const x = centres.current[i];
    if (x !== undefined && width) row.current?.scrollTo({ x: Math.max(0, x - width / 2), animated });
  };
  useOnChange([at, width], () => show(at));
  return (
    <View accessibilityRole="tablist" style={{ direction: 'ltr', borderBottomWidth: 1, borderColor: palette.rule }} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      <HoldTabSwipe>
        <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} scrollEventThrottle={32}
          onScroll={event => setOffset(event.nativeEvent.contentOffset.x)} onContentSizeChange={setWide} contentContainerStyle={{ flexDirection: 'row-reverse', flexGrow: 1, paddingHorizontal: 8, position: 'relative' }}>
          {box ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', bottom: 0, left: 0, height: 2, backgroundColor: palette.accent }, line]} /> : null}
          {labels.map((label, i) => (
            <Tap key={`${i}:${label}`} onPress={() => onPick(i)} accessibilityRole="tab" accessibilityState={{ selected: i === at }} aria-selected={i === at} accessibilityLabel={names?.[i] ?? label}
              onLayout={event => {
                const { x, width: itemWidth } = event.nativeEvent.layout;
                centres.current[i] = x + itemWidth / 2;
                setBoxes(was => {
                  const old = was[i];
                  return old && Math.abs(old.x - x) < 1 && Math.abs(old.width - itemWidth) < 1 ? was : { ...was, [i]: { x, width: itemWidth } };
                });
                if (i === at) show(i, false);
              }}
              style={{ flexGrow: 1, minWidth: MIN_TAP, minHeight: MIN_TAP, paddingHorizontal: icons ? 6 : 8, paddingTop: icons ? 4 : 0, paddingBottom: icons ? 6 : 0, gap: 2,
                alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderColor: 'transparent' }}>
              {icons?.[i] && <TabIcon Icon={icons[i]} color={i === at ? palette.accent : palette.muted} />}
              <Text style={{ color: i === at ? palette.ink : palette.muted, fontSize: icons ? 13 : 16 }}>{label}</Text>
            </Tap>
          ))}
        </ScrollView>
        {offset > 1 && <FadeEdge side="left" height={EDGE} tone={palette.paper} palette={palette} />}
        {wide - offset - width > 1 && <FadeEdge side="right" height={EDGE} tone={palette.paper} palette={palette} />}
      </HoldTabSwipe>
    </View>
  );
}

function TabIcon({ Icon, color }: { Icon: (props: LucideProps) => React.ReactNode; color: string }) {
  return <Icon size={22} color={color} />;
}

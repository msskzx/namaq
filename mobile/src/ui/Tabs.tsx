import { useRef, useState, type ComponentRef } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import type { LucideProps } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import type { Palette } from '@/lib/theme';
import { fillStyle } from '@/ui/fillStyle';
import { SHOW } from '@/ui/motion';
import { useOnChange } from '@/lib/hooks/useOnChange';

export type TabOption<K extends string> = { key: K; label: string; Icon?: (props: LucideProps) => React.ReactNode };

type Box = { x: number; width: number; height: number };

const FRAME = 1;

export default function Tabs<K extends string>({ options, value, onChange, label, palette, fill = false }: {
  options: readonly TabOption<K>[]; value: K; onChange: (key: K) => void; label?: string; palette: Palette; fill?: boolean;
}) {
  const [boxes, setBoxes] = useState<Partial<Record<K, Box>>>({});
  const placed = useRef(false);
  const reduced = useReducedMotion();
  const at = useSharedValue(0);
  const wide = useSharedValue(0);
  const tall = useSharedValue(0);
  const box = boxes[value];
  useOnChange([value, box?.x, box?.width, box?.height, reduced], () => {
    if (!box) return;
    const move = placed.current && !reduced;
    placed.current = true;
    at.set(move ? withTiming(box.x, SHOW) : box.x);
    wide.set(move ? withTiming(box.width, SHOW) : box.width);
    tall.set(box.height);
  });
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: at.get() }],
    width: wide.get(),
    height: tall.get(),
  }));
  const row = useRef<ComponentRef<typeof View>>(null);
  const tabs = useRef(new Map<K, ComponentRef<typeof View>>());
  const place = (key: K, left: number, width: number, height: number) => {
    const x = left - FRAME;
    setBoxes(was => {
      const old = was[key];
      return old && Math.abs(old.x - x) < 1 && Math.abs(old.width - width) < 1 && Math.abs(old.height - height) < 1
        ? was : { ...was, [key]: { x, width, height } };
    });
  };
  const laid = (key: K) => (event: LayoutChangeEvent) => {
    const { x, width, height } = event.nativeEvent.layout;
    place(key, x, width, height);
  };
  const resized = () => tabs.current.forEach((tab, key) => {
    if (row.current) tab.measureLayout(row.current, (x, _y, width, height) => place(key, x, width, height), () => {});
  });
  return (
    <View ref={row} onLayout={resized} accessibilityRole="tablist" accessibilityLabel={label}
      style={{ flexDirection: 'row', alignSelf: fill ? 'stretch' : 'flex-start', padding: 3, gap: 2, borderRadius: 12, borderWidth: FRAME, borderColor: palette.rule }}>
      {box ? <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 3, left: 0, borderRadius: 9, ...fillStyle(palette, true) }, pill]} /> : null}
      {options.map(({ key, label: name, Icon }) => {
        const on = key === value;
        const color = on ? palette.onAccent : palette.muted;
        return (
          <Tap key={key} ref={view => { if (view) tabs.current.set(key, view); else tabs.current.delete(key); }} onPress={() => onChange(key)} onLayout={laid(key)} accessibilityRole="tab" accessibilityState={{ selected: on }} aria-selected={on} accessibilityLabel={name}
            style={({ pressed }) => ({ flex: fill ? 1 : undefined, minHeight: 36, paddingVertical: 6, paddingHorizontal: 14, flexDirection: 'row', gap: 6,
              alignItems: 'center', justifyContent: 'center', borderRadius: 9, ...(box ? { borderWidth: 1, borderColor: 'transparent' } : fillStyle(palette, on)), opacity: pressed && !on ? 0.6 : 1 })}>
            {Icon && <Icon size={16} color={color} />}
            <Text style={{ fontSize: 15, color }}>{name}</Text>
          </Tap>
        );
      })}
    </View>
  );
}

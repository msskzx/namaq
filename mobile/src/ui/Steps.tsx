import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useTouched } from '@/lib/hooks/useTouched';
import { stepAt, stepStops, type Stretch } from '@/lib/stepStops';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTopBarSpace } from '@/ui/TopBar';

const KEPT = 64;

export default function Steps({ keys, height, start = 0, open = true, onScroll, onStep, renderStep }: { keys: readonly (string | number)[]; height: number; start?: number; open?: boolean; onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; onStep?: (step: number) => void; renderStep: (step: number) => ReactNode }) {
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [placed, setPlaced] = useState<Stretch[]>([]);
  const [step, setStep] = useState(0);
  const moved = useRef(false);
  const all = placed.filter(Boolean).length === keys.length;
  const from = all && start > 0 ? placed[start].top : 0;
  useTouched(() => { if (open) moved.current = true; });
  useOnChange([from], () => { if (from > 0 && !moved.current) scroll.current?.scrollTo({ y: from, animated: false }); });
  useOnChange([open, step], () => { if (open) onStep?.(step); });
  return (
    <ScrollView ref={scroll} style={{ height }} scrollEventThrottle={16} snapToOffsets={all ? stepStops(placed, height, KEPT) : undefined} disableIntervalMomentum decelerationRate="fast"
      onScroll={event => { onScroll(event); setStep(stepAt(placed, event.nativeEvent.contentOffset.y + height / 2)); }}>
      {keys.map((key, i) => (
        <View key={key} onLayout={event => { const { y, height: tall } = event.nativeEvent.layout; setPlaced(was => { const now = [...was]; now[i] = { top: y, height: tall }; return now; }); }}
          style={{ minHeight: height, paddingHorizontal: 16, paddingTop: i === 0 ? 0 : top, paddingBottom: bottom, gap: 12 }}>
          {renderStep(i)}
        </View>
      ))}
    </ScrollView>
  );
}

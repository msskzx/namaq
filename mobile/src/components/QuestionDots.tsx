import { View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { Text } from '@/ui/Text';
import { Check, X } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import type { QuestionState } from '@/lib/quiz';
import type { Palette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import RowScroll from '@/ui/RowScroll';
import { MIN_TAP } from '@/ui/tapSize';

const LABELS: Record<QuestionState, string> = { correct: 'صحيح', partial: 'صحيح جزئيًا', incorrect: 'خطأ', unanswered: 'بدون إجابة' };

export default function QuestionDots({ states, current, onPick, palette, inBar, position }: { states: QuestionState[]; current: number; onPick: (index: number) => void; palette: Palette;
  inBar?: boolean; position?: SharedValue<number> }) {
  const size = inBar ? 34 : 40;
  const gap = Math.max(8, MIN_TAP - size);
  const bleed = inBar ? 4 : 12;
  return (
    <RowScroll gap={gap} bleed={bleed} keep={current >= 0 ? { from: current * (size + gap), width: size } : undefined}
      contentStyle={{ alignItems: 'center', paddingVertical: inBar ? 0 : 8 }}>
      {states.map((state, i) => {
        const active = i === current;
        const color = state === 'correct' ? palette.green : state === 'partial' ? palette.amber : state === 'incorrect' ? palette.miss : palette.muted;
        return (
          <Tap key={i} onPress={() => onPick(i)} accessibilityRole="button" accessibilityState={{ selected: active }}
            accessibilityLabel={`السؤال ${num(i + 1)} - ${LABELS[state]}`}
            style={{ direction: 'rtl', width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', borderWidth: active && !position ? 2 : 1, borderColor: active && !position ? palette.ink : color, overflow: 'hidden' }}>
            {state === 'partial' && <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, start: 0, width: size / 2, backgroundColor: palette.amber, opacity: 0.35 }} />}
            {state === 'correct' ? <Check size={20} color={color} />
              : state === 'incorrect' ? <X size={20} color={color} />
              : <Text style={{ color: active || state === 'partial' ? palette.ink : palette.muted, fontWeight: active ? '700' : '400' }}>{num(i + 1)}</Text>}
          </Tap>
        );
      })}
      {position && <Ring position={position} size={size} step={size + gap} edge={bleed} palette={palette} />}
    </RowScroll>
  );
}

function Ring({ position, size, step, edge, palette }: { position: SharedValue<number>; size: number; step: number; edge: number; palette: Palette }) {
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: -position.get() * step }] }));
  return <Animated.View testID="question-ring" pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, right: edge, width: size, justifyContent: 'center' }, moved]}>
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: palette.ink }} />
  </Animated.View>;
}

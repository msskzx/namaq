import { useCallback, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { StyleSheet, useWindowDimensions, View, type ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import CheckList from '@/ui/CheckList';
import { PointingHand } from '@/ui/GestureHint';
import { GUIDE_STEPS, type GuideHub, type GuideStepId } from '@/lib/guideSteps';
import { useAfter } from '@/lib/hooks/useAfter';
import { closeGuide, leaveStep, startStep, STEPS, pointBelow, takeFreshTick, useGuidance, useGuide, useGuiding } from '@/lib/guides';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { appScroll, setCompact } from '@/lib/chrome';
import type { Palette } from '@/lib/theme';

export type Scroller = RefObject<ComponentRef<typeof ScrollView> | null>;

export default function HubGuide({ hub, scroll, palette }: { hub: GuideHub; scroll: Scroller; palette: Palette }) {
  const { done, shown } = useGuide(hub);
  useFocusEffect(useCallback(() => {
    leaveStep();
    if (takeFreshTick()) appScroll(() => scroll.current?.scrollTo({ y: 0, animated: true }), true);
  }, [scroll]));
  const showing = useGuidance().step !== null;
  if (!shown) return null;
  const steps = GUIDE_STEPS[hub];
  return (
    <CheckList title="ابدأ من هنا" closeLabel="أغلق «ابدأ من هنا»" onClose={() => closeGuide(hub)} press="أرني أين" dim={showing} palette={palette}
      items={steps.map(step => ({ label: STEPS[step].want, done: done.includes(step), onPress: () => startStep(step) }))} />
  );
}

export const HAND_ROOM = 54;

const PLACES = {
  row: { paddingLeft: '36%', justifyContent: 'center' },
  card: { paddingLeft: '41%', paddingTop: 26 },
  under: { alignItems: 'center', justifyContent: 'flex-end' },
} as const;

export function GuideHand({ step, at = 'row', bubble = false }: { step: GuideStepId; at?: keyof typeof PLACES; bubble?: boolean }) {
  const guiding = useGuiding(step);
  if (!guiding) return null;
  return <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none', direction: 'ltr', ...PLACES[at] }]}><PointingHand />{bubble && <BubbleBelow />}</View>;
}

const SETTLED = 500;

function BubbleBelow() {
  const mark = useRef<ComponentRef<typeof View>>(null);
  useAfter(SETTLED, () => mark.current?.measureInWindow((_x, y) => pointBelow(y + HAND_ROOM)));
  useOnLeave(() => pointBelow());
  return <View ref={mark} collapsable={false} style={{ position: 'absolute', bottom: 0, height: 1, width: 1 }} />;
}

export function GuideStop({ step, scroll, children }: { step: GuideStepId | undefined; scroll: Scroller; children: ReactNode }) {
  return step ? <Stop step={step} scroll={scroll}>{children}</Stop> : children;
}

function Stop({ step, scroll, children }: { step: GuideStepId; scroll: Scroller; children: ReactNode }) {
  const guiding = useGuiding(step);
  const screen = useWindowDimensions().height;
  const card = useRef<ComponentRef<typeof View>>(null);
  useOnChange([guiding], () => {
    const page = scroll.current?.getInnerViewRef();
    if (!guiding || !page) return;
    setCompact(false);
    card.current?.measureLayout(page, (_x, y, _width, height) => appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, y - (screen - height) / 2), animated: true }), true));
  });
  return <View ref={card} collapsable={false}>{children}<GuideHand step={step} at="card" /></View>;
}

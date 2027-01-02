import { useCallback, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { StyleSheet, useWindowDimensions, View, type ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import CheckList from '@/ui/CheckList';
import { onPicture, TapDot } from '@/ui/GestureHint';
import { AtNameEnd } from '@/ui/NameEnd';
import { SpotlightOn, type Lights } from '@/ui/Spotlight';
import { GUIDE_STEPS, type GuideHub, type GuideStepId } from '@/lib/guideSteps';
import { useAfter } from '@/lib/hooks/useAfter';
import { closeGuide, leaveStepAt, startStep, STEPS, pointBelow, takeFreshTick, useGuide, useGuiding } from '@/lib/guides';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { appScroll, setCompact } from '@/lib/chrome';
import { light, usePalette, type Palette } from '@/lib/theme';

export type Scroller = RefObject<ComponentRef<typeof ScrollView> | null>;

export default function HubGuide({ hub, scroll, palette }: { hub: GuideHub; scroll: Scroller; palette: Palette }) {
  const { done, near, shown } = useGuide(hub);
  useFocusEffect(useCallback(() => {
    leaveStepAt(hub);
    if (takeFreshTick(hub)) appScroll(() => scroll.current?.scrollTo({ y: 0, animated: true }), true);
  }, [hub, scroll]));
  if (!shown) return null;
  const steps = GUIDE_STEPS[hub];
  return (
    <CheckList title="ابدأ من هنا" closeLabel="أغلق «ابدأ من هنا»" onClose={() => closeGuide(hub)} press="أرني أين" finished={{ title: 'أنهيتها كلها', line: 'تجد هذه الخطوات في الإعدادات متى شئت' }} palette={palette}
      items={steps.map(step => ({ label: STEPS[step].want, picture: STEPS[step].picture, done: done.includes(step), later: !near.includes(step), onPress: () => startStep(step) }))} />
  );
}

const NOTE_ROOM = 64;
export const useNoteRoom = (hub: GuideHub) => (useGuide(hub).shown ? NOTE_ROOM : 0);

const NOTE_BELOW = 46;

const PLACES = {
  row: { paddingLeft: '36%', justifyContent: 'center' },
  head: { paddingLeft: '47%', paddingTop: 18 },
  end: { paddingLeft: '8%', justifyContent: 'flex-end', paddingBottom: 8 },
  middle: { justifyContent: 'center', alignItems: 'center' },
  picture: { justifyContent: 'center', alignItems: 'center' },
  under: {},
} as const;

export function GuideDot({ step, at = 'row', lights = at === 'under' ? 'this' : 'down', bubble = false, drop = 0, clear = 0, scroll }: { scroll?: Scroller; drop?: number; clear?: number; step: GuideStepId; at?: keyof typeof PLACES; lights?: Lights | 'none'; bubble?: boolean }) {
  const guiding = useGuiding(step);
  const { scheme, ink } = usePalette();
  if (!guiding) return null;
  return <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none', direction: 'ltr', ...PLACES[at] }]}>{lights !== 'none' && <SpotlightOn lights={lights} dotBelow={at === 'under' ? drop : undefined} />}{at !== 'under' && <TapDot {...(at === 'picture' ? onPicture(scheme) : { colour: scheme === 'dark' ? light.card : ink })} />}{bubble && <BubbleBelow clear={clear} />}{scroll && <BringUp scroll={scroll} />}</View>;
}

export const GuideLight = ({ step, lights = 'down' }: { step: GuideStepId; lights?: Lights }) => (useGuiding(step) ? <SpotlightOn lights={lights} /> : null);

const SETTLED = 500;
const GROWN = 1500;

function BubbleBelow({ clear }: { clear: number }) {
  const mark = useRef<ComponentRef<typeof View>>(null);
  const place = () => mark.current?.measureInWindow((_x, y) => pointBelow(y + NOTE_BELOW + clear));
  useAfter(SETTLED, place);
  useAfter(GROWN, place);
  useOnLeave(() => pointBelow());
  return <View ref={mark} collapsable={false} style={{ position: 'absolute', bottom: 0, height: 1, width: 1 }} />;
}

const ROOM_FOR_NOTE = 220;

function BringUp({ scroll }: { scroll: Scroller }) {
  const screen = useWindowDimensions().height;
  const row = useRef<ComponentRef<typeof View>>(null);
  useAfter(SETTLED, () => row.current?.measureInWindow((_x, top, _width, height) => {
    const page = scroll.current?.getInnerViewRef();
    if (!page || top + height < screen - ROOM_FOR_NOTE) return;
    row.current?.measureLayout(page, (_left, y) => appScroll(() => scroll.current?.scrollTo({ y: y - (screen - height) / 2, animated: true }), true));
  }));
  return <View ref={row} collapsable={false} style={StyleSheet.absoluteFill} />;
}

export function GuideStop({ step, scroll, lights = 'across', edge = false, children }: { step: GuideStepId | readonly GuideStepId[] | undefined; scroll: Scroller; lights?: Lights; edge?: boolean; children: ReactNode }) {
  return step ? <Stop steps={typeof step === 'string' ? [step] : step} scroll={scroll} lights={lights} edge={edge}>{children}</Stop> : children;
}

function Stop({ steps, scroll, lights, edge, children }: { steps: readonly GuideStepId[]; scroll: Scroller; lights: Lights; edge: boolean; children: ReactNode }) {
  const guiding = useGuiding(...steps);
  const screen = useWindowDimensions().height;
  const card = useRef<ComponentRef<typeof View>>(null);
  useOnChange([guiding], () => {
    const page = scroll.current?.getInnerViewRef();
    if (!guiding || !page) return;
    setCompact(false);
    card.current?.measureLayout(page, (_x, y, _width, height) => appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, y - (screen - height) / 2), animated: true }), true));
  });
  return (
    <View ref={card} collapsable={false}>
      <AtNameEnd value={guiding && !edge ? <TapDot colour={light.card} /> : null}>{children}</AtNameEnd>
      {guiding && <SpotlightOn lights={lights} dotBelow={edge ? 0 : undefined} />}
    </View>
  );
}

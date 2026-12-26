import { useMemo, useState } from 'react';
import { Image, View } from 'react-native';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useScrollOffset, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { calledBy, type Caliph } from '@shared/scenes/caliphs';
import { caliphTimeline, type CaliphTimeline } from '@shared/scenes/caliphText';
import { RADI } from '@shared/scenes/umar';
import Card, { useInsideCard } from '@/ui/Card';
import { StandardButton } from '@/ui/IconButton';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import SceneCover from './scenes/SceneCover';
import SwipeHint, { useSwiped } from './scenes/SwipeHint';
import { useSceneSize } from './scenes/SceneFrame';
import SceneWay from './scenes/SceneWay';
import { linkedAyat, ListenButton, ToolsButton } from './scenes/SceneAyah';
import { useSceneListen } from '@/lib/hooks/useSceneListen';
import { caliphPageLinks } from '@shared/scenes/links';
import { useSceneHeight } from './scenes/sceneHeight';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { useFramesRunning } from '@/lib/hooks/useFramesRunning';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { CALIPH_ART, dark, ForcePalette, UI_FONT, type Palette } from '@/lib/theme';
import { caliphFrame, type CaliphFrame } from './caliphs/frame';
import { Nasab } from './caliphs/Nasab';
import { COVERS } from './caliphs/packs';
import { go, GroundFade, part, type Shot } from './caliphs/parts';
import { Sheet } from './caliphs/Sheet';
import { NAME_SHOTS } from './caliphs/shots';
import { sceneLine } from './umar/model';

const STEP_PX = 64;
const TURN_MOST = 0.9;
const INTO = 3.4;
const NEAR = 1;

const filmStep = (seconds: readonly number[], now: number) => {
  'worklet';
  let left = now;
  for (let step = 0; step < seconds.length; step++) {
    if (left < seconds[step]) return step ? step - 1 + Math.min(1, left / Math.min(TURN_MOST, seconds[step])) : 0;
    left -= seconds[step];
  }
  return seconds.length - 1;
};

function Names({ caliph, times, f, t, life, here }: { caliph: Caliph; times: CaliphTimeline; f: CaliphFrame; t: SharedValue<number>; life: SharedValue<number>; here: boolean }) {
  const next = times.sheets[0].start;
  const { Drawn, into } = NAME_SHOTS[caliph.key];
  const shot: Shot = useMemo(() => ({ k: f.whole, t, life, from: 0, cue: {} }), [f.whole, t, life]);
  const picture = useAnimatedStyle(() => {
    const now = t.get();
    return { opacity: 1 - (into ? part(now, next, 0.45, 0.8) : part(now, next, 0, 0.6)), transform: [{ scale: 1 + (into ? INTO : 0.05) * part(now, next, 0, 0.9) }] };
  });
  const names = useAnimatedStyle(() => { const now = t.get(); return { opacity: 1 - part(now, next, 0, 0.35), transform: [{ translateY: -f.H * 0.05 * go(now, next) }] }; });
  const origin = into ? [into[0] * f.whole, into[1] * f.whole - f.wholeLift, 0] : undefined;
  return (
    <View pointerEvents="none" aria-hidden={!here} accessibilityElementsHidden={!here} importantForAccessibility={here ? 'auto' : 'no-hide-descendants'}
      style={{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H, overflow: 'hidden' }}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H, transformOrigin: origin }, picture]}>
        <View style={{ position: 'absolute', left: 0, top: -f.wholeLift }}><Drawn {...shot} /></View>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: f.W, height: f.H }, names]}><Nasab caliph={caliph} times={times} f={f} t={t} /></Animated.View>
    </View>
  );
}

export default function CaliphScene({ caliph }: { caliph: Caliph }) {
  const { film } = useLocalSearchParams<{ film?: string }>();
  const filming = film === '1';
  const reduced = useReducedMotion();
  const reading = useScreenReader();
  const quick = !filming && (reduced || reading);
  const insets = useSafeAreaInsets();
  const { width, height: screen } = useSceneSize();
  const [height, setHeight] = useState(screen);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const focused = useIsFocused();
  const life = useSharedValue(0);
  const began = useSharedValue(-1);
  const [step, setStep] = useState(0);
  const times = useMemo(() => caliphTimeline(caliph), [caliph]);
  const { rests, seconds, end } = times;
  const f = useMemo(() => caliphFrame(width, height, filming, insets.top, insets.bottom), [width, height, filming, insets.top, insets.bottom]);
  const frames = useFrameCallback(frame => {
    if (began.get() < 0) began.set(frame.timestamp);
    life.set((frame.timestamp - began.get()) / 1000);
  }, false);
  useFramesRunning(frames, !quick && focused);
  const stride = quick ? height : STEP_PX;
  const stops = quick ? rests.length - 1 : end;
  const t = useDerivedValue(() => {
    if (filming) return filmStep(seconds, life.get());
    const at = Math.max(0, Math.min(stops, scroll.get() / stride));
    return quick ? rests[Math.round(at)] : at;
  });
  useAnimatedReaction(() => Math.round(t.get()), (now, before) => { if (now !== before) scheduleOnRN(setStep, now); });
  const offsets = useMemo(() => Array.from({ length: stops + 1 }, (_, i) => i * stride), [stops, stride]);
  const at = times.sheets.findLastIndex(sheet => step >= sheet.start - 1);
  const { ground } = CALIPH_ART[caliph.key];
  const leave = useSceneLeave();
  const swiped = useSwiped(scroll);
  const links = at < 0 ? [] : caliphPageLinks(caliph.pages[at]);
  const keys = linkedAyat(links);
  const recited = useSceneListen(keys);
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: ground }} accessibilityLabel={at < 0 ? caliph.name : `${caliph.name}: ${caliph.pages[at].title.replace('\n', ' ')}`}
        onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} stickyHeaderIndices={[0]} showsVerticalScrollIndicator={false} scrollEnabled={!filming} snapToOffsets={offsets} snapToEnd={false} decelerationRate="fast">
          <View style={{ width: f.W, height: f.H, backgroundColor: ground, overflow: 'hidden', direction: 'ltr' }}>
            {times.sheets.map((sheet, i) => (Math.abs(i - at) <= NEAR ? <Sheet key={sheet.start} sheet={sheet} caliph={caliph.key} f={f} t={t} life={life} step={step} /> : null))}
            {at <= 0 ? <Names caliph={caliph} times={times} f={f} t={t} life={life} here={step < times.sheets[0].start} /> : null}
          </View>
          <View style={{ height: stops * stride }} />
        </Animated.ScrollView>
        {filming ? null : <SwipeHint swiped={swiped} />}
        {filming ? null : (
          <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center' }}>
            <StandardButton kind="back" label="رجوع" tone="ink" onPress={leave} />
            <View style={{ flex: 1 }} />
            <ListenButton listen={recited} />
            <SceneWay links={links} />
            <ToolsButton keys={keys} />
          </View>
        )}
      </View>
    </ForcePalette>
  );
}


const COVER_TALL = 620;

function Cover({ caliph, width, height }: { caliph: Caliph; width: number; height: number }) {
  const { ground, ink, lit } = CALIPH_ART[caliph.key];
  const k = width / 440;
  const first = calledBy(caliph);
  const size = width * 0.15;
  return (
    <View style={{ width, height, backgroundColor: ground, overflow: 'hidden', direction: 'ltr' }}>
      <Image source={COVERS[caliph.key]} accessible={false} style={{ position: 'absolute', left: 0, top: Math.min(0, height * 0.82 - 500 * k), width, height: COVER_TALL * k }} />
      <GroundFade height={height} solid={0.18} fade={0.36} tone={ground} />
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 8, alignItems: 'center' }}>
        <Text style={{ fontFamily: UI_FONT, fontSize: size, lineHeight: sceneLine(size) * 0.8, color: ink, textAlign: 'center' }}>{first}<Text style={{ fontSize: size * 0.4 }}>{` ${RADI}`}</Text></Text>
        <Text style={{ fontFamily: UI_FONT, fontSize: 20, lineHeight: 40, color: lit, textAlign: 'center' }}>{caliph.name.slice(first.length + 1)}</Text>
        <Text maxFontSizeMultiplier={1.15} style={{ fontSize: 17, lineHeight: 26, color: ink, textAlign: 'center' }}>{caliph.about}</Text>
      </View>
    </View>
  );
}

export function CaliphCard({ caliph, palette, width, onPress, bleed = false }: { caliph: Caliph; palette: Palette; width: number; onPress: () => void; bleed?: boolean }) {
  const inside = useInsideCard();
  const height = useSceneHeight(width);
  const cover = <Cover caliph={caliph} width={width} height={height} />;
  const shown = <SceneCover id={caliph.key} width={width} opens picture={{ drawing: cover, ground: CALIPH_ART[caliph.key].ground }}>{cover}</SceneCover>;
  return (
    <TapRow onPress={onPress} role="link" label={`افتح مشهد ${caliph.name}`} style={{ flexDirection: 'column' }}>
      <View style={{ gap: 10 }}>
        {bleed && inside ? shown : <Card palette={palette} pad={0} clip bleed={bleed}>{shown}</Card>}
      </View>
    </TapRow>
  );
}

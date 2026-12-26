import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { cancelAnimation, Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { afterHand, afterWait, DATES, LAST_STAGE, stageAt, STAGES, type StageId } from '@shared/play/plant';
import { useSceneSize } from '@/components/scenes/SceneFrame';
import { buzz } from '@/lib/haptics';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useOnLeave } from '@/lib/hooks/useOnLeave';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import { useVoice } from '@/lib/hooks/useVoice';
import { holdTabSwipe } from '@/lib/tabSwipe';
import { PLAY_ART } from '@/lib/theme';
import TapLayer from '@/ui/TapLayer';
import { GameBar, GameEnd } from './GameBar';
import { DRAWN, GARDEN } from './pictures';

const HOLE = { x: 220, y: 746 };
const STONE = { x: 326, y: 858 };
const HEAP = { x: 92, y: 752 };
const RUB = 620;
const REACH = { x: 170, y: 120 };
const FALLS_IN = 78;
const GRAB = 110;
const SLOW = 2600;
const CLOUD = { x: 55, y: 96, below: 72, width: 330, height: 200 };
const RAIN = { x: 80, under: 166, width: 280, tile: 500, end: 822 };
const REST: Partial<Record<StageId, number>> = { rain: 3200, sprout: 1800, palm: 1800 };
const BUNCH = [{ x: 100, y: 452 }, { x: 161, y: 480 }, { x: 222, y: 502 }, { x: 283, y: 480 }, { x: 344, y: 452 }];
const LYING = { x: 84, y: 780, step: 68 };
const DATE = { width: 60, height: 86 };

const clamp = (value: number) => { 'worklet'; return Math.max(0, Math.min(1, value)); };
const slow = (to: number, duration = SLOW) => withTiming(to, { duration, easing: Easing.inOut(Easing.cubic) });

function Ground({ picture, shown }: { picture: number; shown?: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: shown ? shown.get() : 1 }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}><Image source={picture} fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} /></Animated.View>;
}

function Rain({ shown, from }: { shown: SharedValue<number>; from: number }) {
  const fall = useSharedValue(0);
  useOnChange([fall], () => fall.set(withRepeat(withTiming(1, { duration: 900, easing: Easing.linear }), -1)));
  useOnLeave(() => cancelAnimation(fall));
  const seen = useAnimatedStyle(() => ({ opacity: shown.get() }));
  const falling = useAnimatedStyle(() => ({ transform: [{ translateY: (fall.get() - 1) * RAIN.tile }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: RAIN.x, top: from, width: RAIN.width, height: RAIN.end - from, overflow: 'hidden' }, seen]}>
      <Animated.View style={falling}>
        {[0, 1, 2].map(tile => <Image key={tile} source={GARDEN.rain} fadeDuration={0} accessible={false} style={{ width: RAIN.width, height: RAIN.tile }} />)}
      </Animated.View>
    </Animated.View>
  );
}

function Fruit({ at, grown, ripe, picked, pick }: { at: number; grown: SharedValue<number>; ripe: boolean; picked: boolean; pick: () => void }) {
  const down = useSharedValue(0);
  useOnChange([picked], () => { if (picked) down.set(withTiming(1, { duration: 620, easing: Easing.in(Easing.quad) })); });
  const { x, y } = BUNCH[at];
  const style = useAnimatedStyle(() => ({
    opacity: clamp((grown.get() - 0.8) * 5),
    transform: [{ translateX: (LYING.x + at * LYING.step - x) * down.get() }, { translateY: (LYING.y - y) * down.get() }, { rotate: `${down.get() * (at % 2 ? 74 : -68)}deg` }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: x - DATE.width / 2, top: y - DATE.height / 2, ...DATE }, style]}>
      <Image source={GARDEN.date} fadeDuration={0} accessible={false} style={DATE} />
      {ripe && !picked ? <TapLayer label="تمرة" onPress={pick} /> : null}
    </Animated.View>
  );
}

export default function PlantGame() {
  const { width, height } = useSceneSize();
  const scale = Math.max(width / DRAWN.width, height / DRAWN.height);
  const left = (width - DRAWN.width * scale) / 2;
  const top = height - DRAWN.height * scale;
  const cloudAt = Math.max(CLOUD.y, CLOUD.below - top / scale);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<readonly number[]>([]);
  const say = useVoice();
  const leave = useSceneLeave();
  const { id, says, by } = STAGES[at];

  const dug = useSharedValue(0);
  const filled = useSharedValue(0);
  const stoneX = useSharedValue(STONE.x);
  const stoneY = useSharedValue(STONE.y);
  const holding = useSharedValue(false);
  const lastX = useSharedValue(0);
  const lastY = useSharedValue(0);
  const showing = useSharedValue(0);
  const wet = useSharedValue(0);
  const rain = useSharedValue(0);
  const sprout = useSharedValue(0);
  const palm = useSharedValue(0);

  const speak = () => say(says, by === 'itself' ? () => setAt(now => afterWait(now, id)) : undefined, REST[id]);
  const handDone = (stage: StageId) => { buzz(); setAt(now => afterHand(now, stage)); };

  const start: Partial<Record<StageId, () => void>> = {
    dig: () => { dug.set(0.2); },
    drop: () => { showing.set(withDelay(1600, withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.cubic) }), -1))); },
    rain: () => { rain.set(slow(1, 1500)); wet.set(withDelay(1200, slow(1, 3600))); },
    sprout: () => { rain.set(slow(0, 1500)); sprout.set(slow(1)); },
    palm: () => { palm.set(slow(1, 3400)); },
  };
  useOnChange([at], () => { start[id]?.(); speak(); });
  useOnLeave(() => { cancelAnimation(showing); holdTabSwipe(false); });

  const hold = () => { 'worklet'; holding.set(true); cancelAnimation(showing); showing.set(0); };
  const rub = (amount: SharedValue<number>, x: number, y: number, stage: StageId) => {
    'worklet';
    const far = Math.hypot(x - lastX.get(), y - lastY.get());
    lastX.set(x);
    lastY.set(y);
    if (amount.get() >= 1 || Math.abs(x - HOLE.x) > REACH.x || Math.abs(y - HOLE.y) > REACH.y) return;
    amount.set(clamp(amount.get() + far / RUB));
    if (amount.get() >= 1) scheduleOnRN(handDone, stage);
  };
  const letGo = () => {
    'worklet';
    if (!holding.get()) return;
    holding.set(false);
    if (Math.hypot(stoneX.get() - HOLE.x, stoneY.get() - HOLE.y) > FALLS_IN) return;
    stoneX.set(withTiming(HOLE.x, { duration: 220 }));
    stoneY.set(withTiming(HOLE.y, { duration: 220 }));
    scheduleOnRN(handDone, 'drop');
  };
  const byHand = id === 'dig' || id === 'drop' || id === 'cover';
  const finger = Gesture.Pan().enabled(byHand).minDistance(0).maxPointers(1)
    .onBegin(event => {
      'worklet';
      holdTabSwipe(true);
      const x = (event.x - left) / scale, y = (event.y - top) / scale;
      lastX.set(x);
      lastY.set(y);
      if (id === 'drop' && Math.hypot(x - stoneX.get(), y - stoneY.get()) < GRAB) hold();
    })
    .onUpdate(event => {
      'worklet';
      const x = (event.x - left) / scale, y = (event.y - top) / scale;
      if (id === 'dig') rub(dug, x, y, 'dig');
      else if (id === 'cover') rub(filled, x, y, 'cover');
      else if (holding.get()) { stoneX.set(x); stoneY.set(y); }
    })
    .onFinalize(() => { 'worklet'; holdTabSwipe(false); letGo(); });

  const finishByVoice = () => {
    if (id === 'dig') dug.set(slow(1, 900));
    if (id === 'drop') { cancelAnimation(showing); showing.set(0); stoneX.set(slow(HOLE.x, 900)); stoneY.set(slow(HOLE.y, 900)); }
    if (id === 'cover') filled.set(slow(1, 900));
    handDone(id);
  };

  const pick = (date: number) => {
    buzz();
    const now = [...picked, date];
    setPicked(now);
    if (now.length === DATES) handDone('pick');
    else say('تَمْرَة');
  };

  const hole = useAnimatedStyle(() => ({ opacity: 1 - clamp((filled.get() - 0.5) * 2), transform: [{ scale: 0.3 + 0.8 * dug.get() }] }));
  const heap = useAnimatedStyle(() => ({ opacity: 1 - clamp((filled.get() - 0.8) * 5), transform: [{ scale: 0.62 * dug.get() * (1 - 0.8 * filled.get()) }] }));
  const soil = useAnimatedStyle(() => ({ opacity: clamp(filled.get() * 4) * (1 - palm.get()), transform: [{ scale: 0.35 + 0.65 * filled.get() }] }));
  const stoneShown = id === 'drop' || id === 'cover';
  const stone = useAnimatedStyle(() => ({ opacity: 1 - clamp((filled.get() - 0.25) * 4), transform: [{ translateX: stoneX.get() - 60 }, { translateY: stoneY.get() - 40 }, { scale: holding.get() ? 1.12 : 1 }] }));
  const shownWay = useAnimatedStyle(() => ({
    opacity: interpolate(showing.get(), [0, 0.1, 0.8, 1], [0, 0.55, 0.55, 0]),
    transform: [{ translateX: stoneX.get() + (HOLE.x - stoneX.get()) * showing.get() - 60 }, { translateY: stoneY.get() + (HOLE.y - stoneY.get()) * showing.get() - 40 }],
  }));
  const cloud = useAnimatedStyle(() => ({ opacity: clamp(rain.get() * 2), transform: [{ translateX: (1 - rain.get()) * -260 }] }));
  const sproutUp = useAnimatedStyle(() => ({ opacity: clamp(sprout.get() * 6) * (1 - clamp(palm.get() * 3)), transform: [{ scale: 0.1 + 0.9 * sprout.get() }] }));
  const palmUp = useAnimatedStyle(() => ({ opacity: clamp(palm.get() * 5), transform: [{ scale: 0.2 + 0.8 * palm.get() }] }));

  return (
    <View style={{ flex: 1, backgroundColor: PLAY_ART.ground }}>
      <GestureDetector gesture={finger}>
        <View collapsable={false} style={StyleSheet.absoluteFill} accessible={byHand} accessibilityRole={byHand ? 'button' : undefined} accessibilityLabel={byHand ? says : undefined}
          accessibilityActions={byHand ? [{ name: 'activate' }] : []} onAccessibilityAction={finishByVoice}>
          <View style={{ position: 'absolute', left, top, width: DRAWN.width, height: DRAWN.height, transform: [{ scale }], transformOrigin: 'top left' }}>
            <Ground picture={GARDEN.dry} />
            <Ground picture={GARDEN.wet} shown={wet} />
            <Ground picture={GARDEN.green} shown={palm} />
            <Animated.View style={[{ position: 'absolute', left: HEAP.x - 91, top: HEAP.y - 60, transformOrigin: 'bottom' }, heap]}><Image source={GARDEN.mound} fadeDuration={0} accessible={false} style={{ width: 182, height: 68 }} /></Animated.View>
            <Animated.View style={[{ position: 'absolute', left: HOLE.x - 90, top: HOLE.y - 34 }, hole]}><Image source={GARDEN.hole} fadeDuration={0} accessible={false} style={{ width: 180, height: 68 }} /></Animated.View>
            {stoneShown ? <Animated.View testID="stone" style={[{ position: 'absolute', left: 0, top: 0 }, stone]}><Image source={GARDEN.stone} fadeDuration={0} accessible={false} style={{ width: 120, height: 80 }} /></Animated.View> : null}
            {id === 'drop' ? <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, shownWay]}><Image source={GARDEN.stone} fadeDuration={0} accessible={false} style={{ width: 120, height: 80 }} /></Animated.View> : null}
            <Animated.View style={[{ position: 'absolute', left: HOLE.x - 91, top: HOLE.y - 46, transformOrigin: 'bottom' }, soil]}><Image source={GARDEN.mound} fadeDuration={0} accessible={false} style={{ width: 182, height: 68 }} /></Animated.View>
            <Animated.View style={[{ position: 'absolute', left: HOLE.x - 120, top: HOLE.y - 200, transformOrigin: 'bottom' }, sproutUp]}><Image source={GARDEN.sprout} fadeDuration={0} accessible={false} style={{ width: 240, height: 220 }} /></Animated.View>
            <Animated.View style={[{ position: 'absolute', left: HOLE.x - 205, top: HOLE.y - 616, transformOrigin: 'bottom' }, palmUp]}><Image source={GARDEN.tree} fadeDuration={0} accessible={false} style={{ width: 440, height: 640 }} /></Animated.View>
            {at >= stageAt('palm') ? BUNCH.map((_, date) => <Fruit key={date} at={date} grown={palm} ripe={id === 'pick'} picked={picked.includes(date)} pick={() => pick(date)} />) : null}
            {id === 'rain' || id === 'sprout' ? <Rain shown={rain} from={cloudAt + RAIN.under} /> : null}
            <Animated.View style={[{ position: 'absolute', left: CLOUD.x, top: cloudAt }, cloud]}><Image source={GARDEN.cloud} fadeDuration={0} accessible={false} style={{ width: CLOUD.width, height: CLOUD.height }} /></Animated.View>
          </View>
        </View>
      </GestureDetector>
      {at === LAST_STAGE ? <GameEnd leave={leave} /> : null}
      <GameBar leave={leave} again={speak} />
    </View>
  );
}

import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { HEAR_SAYS, hearRound, type Step, type Thing } from '@shared/play/hear';
import { useSceneSize } from '@/components/scenes/SceneFrame';
import { buzz } from '@/lib/haptics';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import { useVoice } from '@/lib/hooks/useVoice';
import { PLAY_ART } from '@/lib/theme';
import TapLayer from '@/ui/TapLayer';
import { GameBar, GameEnd, GameWord } from './GameBar';
import { DRAWN, THING_PICTURE } from './pictures';

const SEAM = 4;
const GROW = 520;
const LOOK_ON = 1400;

type Place = 'whole' | 'top' | 'low';

function Picture({ thing, place, grown, onPress }: { thing: Thing; place: Place; grown: boolean; onPress: () => void }) {
  const { width, height } = useSceneSize();
  const scale = Math.max(width / DRAWN.width, height / DRAWN.height);
  const tall = DRAWN.height * scale;
  const share = useSharedValue(place === 'whole' ? 1 : 0);
  useOnChange([grown], () => { if (grown) share.set(withTiming(1, { duration: GROW, easing: Easing.out(Easing.cubic) })); });
  const half = height / 2 - SEAM / 2;
  const from = place === 'low' ? height / 2 + SEAM / 2 : 0;
  const box = useAnimatedStyle(() => ({ top: from * (1 - share.get()), height: half + (height - half) * share.get() }));
  const inHalf = half / 2 - DRAWN.middle * scale;
  const inWhole = (height - tall) / 2;
  const drawn = useAnimatedStyle(() => ({ transform: [{ translateY: inHalf + (inWhole - inHalf) * share.get() }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, right: 0, overflow: 'hidden', zIndex: grown ? 1 : 0 }, box]}>
      <Animated.View style={[{ position: 'absolute', top: 0, left: (width - DRAWN.width * scale) / 2, width: DRAWN.width * scale, height: tall }, drawn]}>
        <Image source={THING_PICTURE[thing.id]} fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />
      </Animated.View>
      <TapLayer label={thing.name} onPress={onPress} />
    </Animated.View>
  );
}

function Pictures({ step, told, touch }: { step: Step; told: boolean; touch: (thing: Thing) => void }) {
  if (step.kind === 'meet') return <Picture thing={step.thing} place="whole" grown={false} onPress={() => touch(step.thing)} />;
  const shown = step.onTop ? [step.thing, step.other] : [step.other, step.thing];
  return shown.map((thing, at) => (
    <Picture key={thing.id} thing={thing} place={at === 0 ? 'top' : 'low'} grown={told && thing.id === step.thing.id} onPress={() => touch(thing)} />
  ));
}

export default function HearGame() {
  const [steps] = useState(() => hearRound(Math.random));
  const [at, setAt] = useState(0);
  const [told, setTold] = useState(false);
  const say = useVoice();
  const leave = useSceneLeave();
  const over = at === steps.length;
  const step = steps[Math.min(at, steps.length - 1)];
  const next = () => { setAt(now => now + 1); setTold(false); };
  const name = () => say(step.thing.name, next, LOOK_ON);
  const ask = () => {
    if (over) say(HEAR_SAYS.end);
    else if (told) name();
    else if (step.kind === 'find') say(HEAR_SAYS.find(step.thing));
    else say(HEAR_SAYS.start);
  };
  useOnChange([at], ask);
  const touch = (thing: Thing) => {
    if (over) return;
    buzz();
    if (step.kind === 'find' && thing.id !== step.thing.id) { if (!told) say(HEAR_SAYS.missed(thing, step.thing)); return; }
    setTold(true);
    name();
  };
  return (
    <View style={{ flex: 1, backgroundColor: PLAY_ART.ground }}>
      <Animated.View key={Math.min(at, steps.length - 1)} entering={FadeIn.duration(420)} style={StyleSheet.absoluteFill}>
        <Pictures step={step} told={told || over} touch={touch} />
      </Animated.View>
      {told ? <GameWord text={step.thing.name} /> : null}
      {over ? <GameEnd leave={leave} /> : null}
      <GameBar leave={leave} again={ask} />
    </View>
  );
}

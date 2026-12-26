import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { HEAR_SAYS, hearRound, type Step, type Thing } from '@shared/play/hear';
import { buzz } from '@/lib/haptics';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import { useVoice } from '@/lib/hooks/useVoice';
import { PLAY_ART } from '@/lib/theme';
import Choice from './Choice';
import { GameBar, GameEnd, GameWord } from './GameBar';
import { THING_PICTURE } from './pictures';

const LOOK_ON = 1400;

const picture = ({ id }: Thing) => <Image source={THING_PICTURE[id]} fadeDuration={0} accessible={false} style={{ width: '100%', height: '100%' }} />;

function Pictures({ step, told, touch }: { step: Step; told: boolean; touch: (thing: Thing) => void }) {
  if (step.kind === 'meet') return <Choice label={step.thing.name} place="whole" grown={false} onPress={() => touch(step.thing)}>{picture(step.thing)}</Choice>;
  const shown = step.onTop ? [step.thing, step.other] : [step.other, step.thing];
  return shown.map((thing, at) => (
    <Choice key={thing.id} label={thing.name} place={at === 0 ? 'top' : 'low'} grown={told && thing.id === step.thing.id} onPress={() => touch(thing)}>{picture(thing)}</Choice>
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
  const name = () => say(HEAR_SAYS.name(step.thing), next, LOOK_ON);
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

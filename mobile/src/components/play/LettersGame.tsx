import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { LETTER_SAYS, lettersToFill, lettersToFind, type Letter, type LetterStep } from '@shared/play/letters';
import { useSceneSize } from '@/components/scenes/SceneFrame';
import { buzz } from '@/lib/haptics';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import { useVoice } from '@/lib/hooks/useVoice';
import { PLAY_ART } from '@/lib/theme';
import Choice from './Choice';
import { GameBar, GameEnd, GameWord } from './GameBar';
import LetterShape from './LetterShape';
import LetterTrace from './LetterTrace';
import { DRAWN, LETTER_PICTURE } from './pictures';
import Rain from './Rain';

const LOOK_ON = 1800;
const RAIN_FROM = 264;
const LETTER_TALL = 400;
const ROOM = 48;

function WordPicture({ letter }: { letter: Letter }) {
  const { width, height } = useSceneSize();
  const scale = Math.max(width / DRAWN.width, height / DRAWN.height);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: (width - DRAWN.width * scale) / 2, top: (height - DRAWN.height * scale) / 2, width: DRAWN.width, height: DRAWN.height, transform: [{ scale }], transformOrigin: 'top left' }}>
        <Image source={LETTER_PICTURE[letter.id]} fadeDuration={0} accessible={false} style={{ width: DRAWN.width, height: DRAWN.height }} />
        {letter.id === 'م' ? <Rain from={RAIN_FROM} /> : null}
      </View>
    </View>
  );
}

function Letters({ step, told, touch }: { step: Extract<LetterStep, { kind: 'find' }>; told: boolean; touch: (letter: Letter) => void }) {
  const { width, height } = useSceneSize();
  const tall = LETTER_TALL * Math.max(width / DRAWN.width, height / DRAWN.height);
  const fit = Math.min(1, (height / 2 - ROOM) / tall);
  const shown = step.onTop ? [step.letter, step.other] : [step.other, step.letter];
  return shown.map((letter, at) => (
    <Choice key={letter.id} label={letter.name} place={at === 0 ? 'top' : 'low'} grown={told && letter.id === step.letter.id} onPress={() => touch(letter)}>
      <View style={{ flex: 1, backgroundColor: PLAY_ART.panels[at] }}>
        <View style={{ flex: 1, transform: [{ scale: fit }], transformOrigin: `50% ${100 * DRAWN.middle / DRAWN.height}%` }}><LetterShape id={letter.id} /></View>
      </View>
    </Choice>
  ));
}

export default function LettersGame() {
  const [letters] = useState(() => lettersToFill(Math.random));
  const [filled, setFilled] = useState<readonly Letter[]>([]);
  const [finds, setFinds] = useState<readonly LetterStep[]>([]);
  const [at, setAt] = useState(0);
  const [told, setTold] = useState(false);
  const say = useVoice();
  const leave = useSceneLeave();
  const steps: LetterStep[] = [...letters.map((letter): LetterStep => ({ kind: 'trace', letter })), ...finds];
  const over = at === steps.length;
  const now = Math.min(at, steps.length - 1);
  const step = steps[now];
  const next = (known: readonly Letter[]) => {
    if (at === letters.length - 1) setFinds(lettersToFind(known, Math.random));
    setAt(at + 1);
    setTold(false);
  };
  const name = (known: readonly Letter[]) => say(LETTER_SAYS.told(step.letter), () => next(known), LOOK_ON);
  const ask = () => {
    if (over) say(LETTER_SAYS.end);
    else if (told) name(filled);
    else if (step.kind === 'find') say(LETTER_SAYS.find(step.letter));
    else say(LETTER_SAYS.start);
  };
  useOnChange([at], ask);
  const finish = () => {
    const known = step.kind === 'trace' ? [...filled, step.letter] : filled;
    setFilled(known);
    setTold(true);
    name(known);
  };
  const touch = (letter: Letter) => {
    if (over) return;
    buzz();
    if (letter.id === step.letter.id) finish();
    else if (step.kind === 'find' && !told) say(LETTER_SAYS.missed(letter, step.letter));
  };
  const tracing = step.kind === 'trace' && !told && !over;
  return (
    <View style={{ flex: 1, backgroundColor: PLAY_ART.ground }}>
      <Animated.View key={now} entering={FadeIn.duration(420)} style={StyleSheet.absoluteFill}>
        {step.kind === 'find' ? <Letters step={step} told={told || over} touch={touch} /> : <>
          <WordPicture letter={step.letter} />
          <LetterTrace letter={step.letter} finished={told || over} say={say} done={finish} />
        </>}
      </Animated.View>
      {told ? <GameWord text={step.letter.word} /> : null}
      {over ? <GameEnd leave={leave} /> : null}
      <GameBar leave={leave} again={ask} skip={tracing ? () => next(filled) : undefined} />
    </View>
  );
}

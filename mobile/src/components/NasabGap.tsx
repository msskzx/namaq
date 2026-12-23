import { StyleSheet, View } from 'react-native';
import Animated, { measure, useAnimatedStyle, type AnimatedRef, type SharedValue } from 'react-native-reanimated';
import Chip from '@/ui/Chip';
import NamePill, { PillSizer } from '@/ui/NamePill';
import { Text } from '@/ui/Text';
import { glide, part, settle, useAnswerClock } from '@/ui/motion';
import { BOX_ASKED } from '@shared/quiz/choiceKinds';
import { afterBin, lineWords, type LineWord } from '@shared/tarajimLine';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';

const FLY = { from: 230, length: 480 };
const LANDED = FLY.from + FLY.length;
const LEAVE = 160;
const LIGHT = LANDED + 130;
const TURN = 120;
const GROW = 140;
const HOLD = 330;
const FADE = 320;
const ARC = 18;
const WORD_GAP = 6;

type Line = { before: string; after: string };
type Spot = AnimatedRef<Animated.View>;

export function useNasabClock(answered: boolean, line: Line | undefined) {
  const names = line ? [...line.before.split(' '), ...line.after.split(' ')].length : 0;
  return useAnswerClock(answered && !!line, LIGHT + names * TURN + HOLD + FADE);
}

function LinkWord({ said, clock, palette }: { said: LineWord; clock: SharedValue<number>; palette: Palette }) {
  const link = said.link ?? 0;
  const band = useAnimatedStyle(() => {
    const now = clock.get();
    const from = LIGHT + link * TURN;
    return { opacity: 1 - part(now, from + HOLD, FADE), transform: [{ scaleX: settle(part(now, from + (GROW * said.nth) / said.of, GROW / said.of)) }] };
  });
  const style = { color: palette.ink, fontSize: 20, lineHeight: 40 };
  if (said.link === null) return <Text style={style}>{said.word}</Text>;
  const right = said.nth === 0 ? 6 : 0;
  const left = said.nth === said.of - 1 ? 6 : 0;
  return (
    <View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 4, bottom: 4, left: -WORD_GAP / 2, right: -WORD_GAP / 2, backgroundColor: bandTone(palette, 'saved'), transformOrigin: 'right',
        borderTopRightRadius: right, borderBottomRightRadius: right, borderTopLeftRadius: left, borderBottomLeftRadius: left }, band]} />
      <Text style={style}>{said.word}</Text>
    </View>
  );
}

function Blank({ names, answer, answered, link, spot, clock, palette }: { names: string[]; answer: string; answered: boolean; link: number; spot: Spot; clock: SharedValue<number>; palette: Palette }) {
  const asking = useAnimatedStyle(() => ({ opacity: answered ? 1 - part(clock.get(), LANDED - LEAVE, LEAVE) : 1 }));
  const filled = useAnimatedStyle(() => ({ opacity: part(clock.get(), LANDED - 40, 40) }));
  const green = useAnimatedStyle(() => ({ opacity: 1 - part(clock.get(), LIGHT + link * TURN + HOLD, FADE) }));
  return (
    <Animated.View ref={spot} collapsable={false}>
      <PillSizer names={names} />
      <Animated.View style={asking}><Chip role="text" label={BOX_ASKED} on={false} dashed grow palette={palette} /></Animated.View>
      {answered && <NamePill name={answer} palette={palette} place={[StyleSheet.absoluteFill, filled]} fill={green} />}
    </Animated.View>
  );
}

export function NasabGap({ line, choices, answer, answered, spot, clock, palette }: { line: Line; choices: string[]; answer: string; answered: boolean; spot: Spot; clock: SharedValue<number>; palette: Palette }) {
  const said = lineWords(line);
  const word = (each: LineWord, i: number) => <LinkWord key={i} said={each} clock={clock} palette={palette} />;
  return (
    <View accessible accessibilityLabel={`النسب: ${line.before} ${answered ? afterBin(answer) : 'فراغ'} ${line.after}`}
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: WORD_GAP, rowGap: 4, marginHorizontal: 16, paddingTop: 10, paddingBottom: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: palette.rule }}>
      {said.before.map(word)}
      <Blank key="blank" names={choices.map(afterBin)} answer={afterBin(answer)} answered={answered} link={said.blank} spot={spot} clock={clock} palette={palette} />
      {said.after.map((each, i) => word(each, said.before.length + 1 + i))}
    </View>
  );
}

export function FlyingName({ name, from, to, frame, clock, palette }: { name: string; from: Spot; to: Spot; frame: Spot; clock: SharedValue<number>; palette: Palette }) {
  const look = useAnimatedStyle(() => {
    const now = clock.get();
    if (now < FLY.from || now >= LANDED + LEAVE) return { opacity: 0 };
    const box = measure(frame);
    const start = measure(from);
    const end = measure(to);
    if (!box || !start || !end) return { opacity: 0 };
    const gone = glide(part(now, FLY.from, FLY.length));
    const x = start.pageX + start.width / 2 + (end.pageX + end.width / 2 - start.pageX - start.width / 2) * gone - ARC * Math.sin(Math.PI * gone);
    const y = start.pageY + start.height / 2 + (end.pageY + end.height / 2 - start.pageY - start.height / 2) * gone;
    return { opacity: 1 - part(now, LANDED, LEAVE), width: end.width, height: end.height, transform: [{ translateX: x - box.pageX - end.width / 2 }, { translateY: y - box.pageY - end.height / 2 }] };
  });
  return <NamePill name={afterBin(name)} palette={palette} place={[{ position: 'absolute', top: 0, left: 0, opacity: 0 }, look]} />;
}

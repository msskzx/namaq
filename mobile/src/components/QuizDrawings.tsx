import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { num } from '@shared/quran/arabicNumber';
import type { QuizDrawing as Drawing } from '@shared/quiz/choiceKinds';
import { labelRows, yearLine } from '@shared/quiz/yearLine';
import { laqabKey } from '@shared/tarajimNames';
import { tieWord } from '@shared/tarajimGraph';
import { personSeal, TITLE_SEALS } from '@shared/titleSeals';
import { bandTone } from '@/lib/marks';
import { findPerson, personName, tiesGraph } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { kindColor } from '@/lib/tieColours';
import Chip from '@/ui/Chip';
import { useMarkIn } from '@/ui/motion';
import { Text } from '@/ui/Text';
import TitleSeal from '@/ui/TitleSeal';
import { NasabTree } from './NasabTree';

type Shown = { answer?: string; palette: Palette };

const DASH = '5 5';
const LINE = 2;
const ASKED = 46;
const SEAL = 72;
const SEAL_NAME = 28;

function Asked({ size, palette }: { size: number; palette: Palette }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={size / 2 - LINE} fill="none" stroke={palette.amber} strokeWidth={LINE} strokeDasharray={DASH} />
      </Svg>
      <Text style={{ color: palette.amber, fontSize: size * 0.45 }}>؟</Text>
    </View>
  );
}

function Answer({ says, color, palette }: { says: string; color: string; palette: Palette }) {
  return <Animated.View style={useMarkIn(true)}><Chip role="text" on lit tint={color} label={says} palette={palette} /></Animated.View>;
}

function Name({ slug, palette }: { slug: string; palette: Palette }) {
  return <View style={{ flexShrink: 1 }}><Chip role="text" on={false} label={personName(findPerson(slug)!)} palette={palette} /></View>;
}

const sealOf = (slug: string) => personSeal(findPerson(slug)!).seal;

function SealedName({ slug, palette }: { slug: string; palette: Palette }) {
  const shown = useMarkIn(true);
  const seal = sealOf(slug);
  const name = personName(findPerson(slug)!);
  if (!seal) return <Name slug={slug} palette={palette} />;
  return (
    <Animated.View style={[{ flexShrink: 1, alignItems: 'center' }, shown]}>
      <TitleSeal written={seal.written} size={SEAL} palette={palette} />
      <View style={{ minHeight: SEAL_NAME, justifyContent: 'center' }}>{seal.said === name ? null : <Text style={{ color: palette.ink, fontSize: 14, lineHeight: 24, textAlign: 'center' }}>{name}</Text>}</View>
    </Animated.View>
  );
}

function Thread({ solid, palette }: { solid?: string; palette: Palette }) {
  return (
    <View style={{ flex: 1, minWidth: 14, height: LINE }}>
      <Svg width="100%" height={LINE}><Line x1="0" x2="100%" y1={LINE / 2} y2={LINE / 2} stroke={solid ?? palette.amber} strokeWidth={LINE} strokeDasharray={solid ? undefined : DASH} /></Svg>
    </View>
  );
}

function Tie({ people: [a, b], answer, palette }: Shown & { people: [string, string] }) {
  const [of, to] = [findPerson(a)!, findPerson(b)!];
  const tie = answer === undefined ? undefined : tiesGraph().ties.get(b)?.find(each => each.to === a && tieWord(each.kind, of.sex, to.sex, each.kin) === answer);
  const color = answer === undefined ? undefined : tie ? kindColor(palette, tie.kind) : palette.green;
  const Person = answer === undefined ? Name : SealedName;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: sealOf(a) || sealOf(b) ? SEAL + SEAL_NAME : undefined }}>
      <Person slug={a} palette={palette} />
      <Thread solid={color} palette={palette} />
      {answer === undefined ? <Asked size={ASKED} palette={palette} /> : <Answer says={answer} color={color!} palette={palette} />}
      <Thread solid={color} palette={palette} />
      <Person slug={b} palette={palette} />
    </View>
  );
}

const FORK = 44;

function Meet({ people: [a, b], answer, palette }: Shown & { people: [string, string] }) {
  const [wide, setWide] = useState(0);
  const side = (at: number) => `M${wide / 2} 0C${wide / 2} ${FORK * 0.7} ${at} ${FORK * 0.3} ${at} ${FORK}`;
  const stroke = answer === undefined ? palette.amber : palette.green;
  return (
    <View onLayout={event => setWide(event.nativeEvent.layout.width)} style={{ alignItems: 'center' }}>
      <View style={{ minHeight: ASKED, justifyContent: 'flex-end' }}>
        {answer === undefined ? <Asked size={ASKED} palette={palette} /> : <Answer says={answer} color={palette.green} palette={palette} />}
      </View>
      <Svg width={wide} height={FORK}>
        {[0.25, 0.75].map(share => <Path key={share} d={side(wide * share)} fill="none" stroke={stroke} strokeWidth={LINE} strokeDasharray={answer === undefined ? DASH : undefined} />)}
      </Svg>
      <View style={{ flexDirection: 'row', alignSelf: 'stretch', alignItems: 'flex-start' }}>
        {[a, b].map(slug => <View key={slug} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4 }}><Name slug={slug} palette={palette} /></View>)}
      </View>
    </View>
  );
}

const MARK = 16;
const INNER = MARK - LINE;
const TICK = 5;
const APART = { one: 26, two: 58 };
const LABEL_HIGH = 22;
const LABEL_WIDE = 80;

function Years({ years, answer, picked, palette }: Shown & { years: Record<string, number[]>; picked?: string }) {
  const [wide, setWide] = useState(0);
  const room = Math.max(1, wide - 2 * MARK);
  const { from, to, ticks } = yearLine(Object.values(years).flat(), room, APART.one);
  const x = (year: number) => MARK + ((to - year) / (to - from)) * room;
  const marks = Object.entries(years).map(([value, all]) => ({ value, all, left: x(Math.max(...all)), right: x(Math.min(...all)) })).sort((a, b) => a.left - b.left);
  const rows = labelRows(marks.map(({ left, right }) => (left + right) / 2), Object.values(years).some(all => all.length > 1) ? APART.two : APART.one);
  const low = rows.includes(1);
  const line = LABEL_HIGH + MARK / 2;
  const look = (value: string) => {
    if (value === answer) return { edge: palette.green, fill: palette.green, says: palette.green };
    if (value === picked) return answer === undefined ? { edge: palette.markEdge, fill: bandTone(palette, 'mark'), says: palette.ink } : { edge: palette.miss, fill: palette.card, says: palette.miss };
    return { edge: palette.amber, fill: palette.card, says: palette.ink };
  };
  return (
    <View onLayout={event => setWide(event.nativeEvent.layout.width)} style={{ height: line + MARK / 2 + LABEL_HIGH * (low ? 2 : 1), direction: 'ltr' }}>
      {wide > 0 && <>
        <Svg width={wide} height={line + MARK / 2} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Line x1={MARK} x2={MARK + room} y1={line} y2={line} stroke={palette.rule} strokeWidth={LINE} />
          {ticks.map(tick => <Line key={tick} x1={x(tick)} x2={x(tick)} y1={line - TICK} y2={line + TICK} stroke={palette.rule} />)}
          {marks.map(({ value, left, right }) => {
            const { edge, fill } = look(value);
            return <Rect key={value} x={left - INNER / 2} y={line - INNER / 2} width={right - left + INNER} height={INNER} rx={INNER / 2} fill={fill} stroke={edge} strokeWidth={LINE} />;
          })}
        </Svg>
        {marks.map(({ value, all, left, right }, i) => (
          <Text key={value} style={{ position: 'absolute', left: (left + right) / 2 - LABEL_WIDE / 2, width: LABEL_WIDE, top: rows[i] ? line + MARK / 2 : 0, height: LABEL_HIGH, lineHeight: LABEL_HIGH, color: look(value).says, fontSize: 15, fontWeight: value === answer ? '700' : '400', textAlign: 'center' }}>{all.map(num).join(' أو ')}</Text>
        ))}
        <Text style={{ position: 'absolute', right: 0, bottom: 0, color: palette.muted, fontSize: 13 }}>{from === 0 ? 'الهجرة' : num(from)}</Text>
        <Text style={{ position: 'absolute', left: 0, bottom: 0, color: palette.muted, fontSize: 13 }}>{num(to)}</Text>
      </>}
    </View>
  );
}

const RING = 100;

function Laqab({ answer, palette }: Shown) {
  const seal = answer === undefined ? undefined : TITLE_SEALS.find(({ key }) => key === laqabKey(answer));
  const shown = useMarkIn(answer !== undefined);
  return (
    <View style={{ alignSelf: 'center', width: RING, height: RING }}>
      {answer === undefined ? <Asked size={RING} palette={palette} /> : (
        <Animated.View style={shown}>
          {seal ? <TitleSeal written={seal.written} size={RING} palette={palette} /> : (
            <View style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center', padding: 14 }}>
              <View style={StyleSheet.absoluteFill}><TitleSeal written={[]} size={RING} palette={palette} /></View>
              <Text numberOfLines={3} style={{ color: palette.amber, fontSize: 19, lineHeight: 26, textAlign: 'center' }}>{answer}</Text>
            </View>
          )}
        </Animated.View>
      )}
    </View>
  );
}

export function MeetingTree({ people, palette }: { people: [string, string]; palette: Palette }) {
  return <View style={{ marginHorizontal: 16 }}><NasabTree slugs={people} palette={palette} meetings={false} linked={false} text={false} inCard /></View>;
}

export default function QuizDrawing({ drawing, answer, picked, palette }: Shown & { drawing: Drawing; picked?: string }) {
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ marginHorizontal: 16, paddingVertical: 4 }}>
      {drawing.kind === 'tie' && <Tie people={drawing.people} answer={answer} palette={palette} />}
      {drawing.kind === 'meet' && <Meet people={drawing.people} answer={answer} palette={palette} />}
      {drawing.kind === 'years' && <Years years={drawing.years} answer={answer} picked={picked} palette={palette} />}
      {drawing.kind === 'laqab' && <Laqab answer={answer} palette={palette} />}
    </View>
  );
}

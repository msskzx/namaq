import { View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { num } from '@shared/quran/arabicNumber';
import { dotKind, DOT_NAMES, legendKinds, MADINAH_YEARS, yearLabel, type DotKind, type TimelineYear } from '@shared/battles/timeline';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import RowScroll from '@/ui/RowScroll';
import { MIN_TAP } from '@/ui/tapSize';
import SplitBar from '@/ui/SplitBar';
import { sideNames, type AppBattle } from '@shared/battles/battle';
import { SidesHead } from './BattleParts';
import type { Palette } from '@/lib/theme';

const DOT = 8;
const STEP = DOT + 3;
const ABOVE_AXIS = 6;
const SKIP = 28;
const NAME_DOT = 12;
const BIG_DOT = 20;

export function DotShape({ kind, palette, cx, cy, size = DOT }: { kind: DotKind; palette: Palette; cx: number; cy: number; size?: number }) {
  const color = kind === 'battle' ? palette.muted : palette.accent;
  return <Circle cx={cx} cy={cy} r={size / 2 - 0.75} fill={kind === 'sariyyah' ? 'none' : color} stroke={color} strokeWidth={1.5} />;
}

function Year({ column, height, width, lit, palette, onYear }: { column: TimelineYear; height: number; width: number; lit: boolean; palette: Palette; onYear: (year: number) => void }) {
  const drawing = (
    <>
      <Svg width={width} height={height}>
        <Line x1={0} x2={width} y1={height - 0.5} y2={height - 0.5} stroke={lit ? palette.accent : palette.rule} strokeWidth={lit ? 2 : 1} />
        {column.dots.map((dot, i) => <DotShape key={dot.slug} kind={dot.kind} palette={palette} cx={width / 2} cy={height - ABOVE_AXIS - DOT / 2 - i * STEP} />)}
      </Svg>
      <Text style={{ color: lit ? palette.accent : palette.muted, fontSize: lit ? 15 : 12, fontWeight: lit ? '700' : '400', textAlign: 'center', marginTop: 4 }}>{num(column.year)}</Text>
    </>
  );
  return column.dots.length
    ? <TapRow onPress={() => onYear(column.year)} label={yearLabel(column)} style={{ flexDirection: 'column', alignItems: 'center', width }}>{drawing}</TapRow>
    : <View style={{ width, alignItems: 'center' }}>{drawing}</View>;
}

const skips = (columns: TimelineYear[]) => columns.filter((column, i) => i > 0 && column.year > columns[i - 1].year + 1).length;

function Skip({ height, palette }: { height: number; palette: Palette }) {
  return (
    <View style={{ width: SKIP, alignItems: 'center' }} accessible={false}>
      <Svg width={SKIP} height={height}>
        <Line x1={0} x2={SKIP} y1={height - 0.5} y2={height - 0.5} stroke={palette.rule} strokeWidth={1} strokeDasharray="2 3" />
      </Svg>
    </View>
  );
}

function Axis({ columns, width = MIN_TAP, lit, palette, onYear }: { columns: TimelineYear[]; width?: number; lit?: number; palette: Palette; onYear: (year: number) => void }) {
  const height = Math.max(...columns.map(column => column.dots.length)) * STEP + ABOVE_AXIS;
  return (
    <RowScroll gap={0}>
      {columns.flatMap((column, i) => [
        ...(i > 0 && column.year > columns[i - 1].year + 1 ? [<Skip key={`skip-${column.year}`} height={height} palette={palette} />] : []),
        <Year key={column.year} column={column} height={height} width={Math.max(width, MIN_TAP)} lit={column.year === lit} palette={palette} onYear={onYear} />,
      ])}
    </RowScroll>
  );
}

export function Legend({ kinds, palette }: { kinds: DotKind[]; palette: Palette }) {
  return (
    <View style={{ direction: 'ltr', flexDirection: 'row-reverse', gap: 14 }}>
      {kinds.map(kind => (
        <View key={kind} style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 5 }}>
          <Svg width={DOT} height={DOT}><DotShape kind={kind} palette={palette} cx={DOT / 2} cy={DOT / 2} /></Svg>
          <Text style={{ color: palette.muted, fontSize: 13 }}>{DOT_NAMES[kind]}</Text>
        </View>
      ))}
    </View>
  );
}

export function BattleYears({ columns, lit, width, palette, onYear }: { columns: TimelineYear[]; lit: number; width: number; palette: Palette; onYear: (year: number) => void }) {
  return (
    <View style={{ gap: 10 }}>
      {lit > MADINAH_YEARS && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>بعد السنة {num(MADINAH_YEARS)}</Text>}
      <Axis columns={columns} width={Math.floor((width - skips(columns) * SKIP) / columns.length)} lit={lit} palette={palette} onYear={onYear} />
      <Legend kinds={legendKinds(columns)} palette={palette} />
    </View>
  );
}

export const isBigBattle = (battle: AppBattle) => !!(battle.moments.length || (battle.counts.muslims && battle.counts.others));

export function KindDot({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const size = isBigBattle(battle) ? BIG_DOT : NAME_DOT;
  return (
    <Svg width={size} height={size}>
      <DotShape kind={dotKind(battle.kind?.value)} palette={palette} cx={size / 2} cy={size / 2} size={size} />
    </Svg>
  );
}

export function ArmyNumbers({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const { muslims, others } = battle.counts;
  if (!muslims || !others) return null;
  const [ours, theirs] = sideNames(battle);
  return (
    <View accessible style={{ gap: 2 }} accessibilityLabel={`${ours} ${num(muslims.value)}، ${theirs} ${num(others.value)}`}>
      <SidesHead battle={battle} palette={palette} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ color: palette.ink, fontSize: 15 }}>{num(muslims.value)}</Text>
        <SplitBar first={muslims.value} second={others.value} palette={palette} />
        <Text style={{ color: palette.muted, fontSize: 15 }}>{num(others.value)}</Text>
      </View>
    </View>
  );
}

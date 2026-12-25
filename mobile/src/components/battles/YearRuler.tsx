import { View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import { num } from '@shared/quran/arabicNumber';
import { UNDATED_TITLE, yearTitle } from '@shared/battles/timeline';
import type { RulerMark, RulerStop } from '@shared/battles/atlas';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import RowScroll from '@/ui/RowScroll';
import { MIN_TAP } from '@/ui/tapSize';
import type { Palette } from '@/lib/theme';

const MONTHS = 12;
const HIGH = 46;
const AXIS = 30;
const YEAR = MIN_TAP;
const FOLD = 30;
const NAMED = 96;
const BEFORE_TITLE = 'قبل الهجرة';
const UNDATED_SHORT = 'بلا سنة';

const widthOf = (mark: RulerMark<RulerStop>) => ('fold' in mark ? FOLD : 'stop' in mark && typeof mark.stop !== 'number' ? NAMED : YEAR);

export const stopTitle = (stop: RulerStop) => (stop === 'all' ? 'الكل' : stop === 'undated' ? UNDATED_TITLE : stop === 'before' ? BEFORE_TITLE : yearTitle(stop));
const stopLabel = (stop: RulerStop) => (stop === 'all' ? 'الكل' : stop === 'undated' ? UNDATED_SHORT : stop === 'before' ? BEFORE_TITLE : num(stop));

function Year({ width, picked, months, palette }: { width: number; picked: boolean; months: boolean; palette: Palette }) {
  const step = width / MONTHS;
  return (
    <Svg width={width} height={HIGH} style={{ direction: 'ltr' }}>
      {picked && <Rect x={0} y={AXIS - 9} width={width} height={18} rx={4} fill={palette.accent} fillOpacity={0.18} />}
      <Line x1={0} x2={width} y1={AXIS} y2={AXIS} stroke={palette.rule} strokeWidth={1.5} />
      <Line x1={width - 0.5} x2={width - 0.5} y1={AXIS - 12} y2={AXIS + 12} stroke={palette.rule} strokeWidth={1} />
      {months && Array.from({ length: MONTHS - 1 }, (_, i) => (
        <Line key={i} x1={width - (i + 1) * step} x2={width - (i + 1) * step} y1={AXIS - (i === 5 ? 7 : 4)} y2={AXIS} stroke={palette.rule} strokeOpacity={0.6} />
      ))}
      {picked && months && Array.from({ length: MONTHS }, (_, i) => (
        <Circle key={i} cx={width - (i + 0.5) * step} cy={AXIS} r={1.8} fill={palette.accent} fillOpacity={0.35 + 0.65 * Math.sin((Math.PI * i) / (MONTHS - 1))} />
      ))}
      {picked && <>
        <Circle cx={width / 2} cy={10} r={8} fill={palette.accent} />
        <Circle cx={width / 2 + 3.5} cy={8} r={7} fill={palette.card} />
      </>}
    </Svg>
  );
}

const label = (text: string, picked: boolean, palette: Palette) => (
  <Text numberOfLines={1} style={{ color: picked ? palette.ink : palette.muted, fontSize: picked ? 16 : 13, fontWeight: picked ? '700' : '400', textAlign: 'center' }}>{text}</Text>
);

export default function YearRuler<S extends RulerStop>({ marks, picked, onPick, titled = false, palette }: { marks: RulerMark<S>[]; picked: S | undefined; onPick: (stop: S) => void; titled?: boolean; palette: Palette }) {
  const at = marks.findIndex(mark => 'stop' in mark && mark.stop === picked);
  const keep = at < 0 ? undefined : { from: marks.slice(0, at).reduce((sum, mark) => sum + widthOf(mark), 0), width: widthOf(marks[at]) };
  return (
    <RowScroll gap={0} keep={keep}>
      {marks.map(mark => {
        if ('fold' in mark) {
          return (
            <View key={`fold-${mark.fold[0]}`} accessible={false} style={{ width: FOLD, alignItems: 'center' }}>
              <Svg width={FOLD} height={HIGH}><Line x1={0} x2={FOLD} y1={AXIS} y2={AXIS} stroke={palette.rule} strokeDasharray="2 4" /></Svg>
              {label('…', false, palette)}
            </View>
          );
        }
        if ('empty' in mark) {
          return (
            <View key={`empty-${mark.empty}`} accessible={false} style={{ width: YEAR, alignItems: 'center', opacity: 0.5 }}>
              <Year width={YEAR} picked={false} months palette={palette} />
              {label(num(mark.empty), false, palette)}
            </View>
          );
        }
        const on = mark.stop === picked;
        const width = widthOf(mark);
        const name = stopTitle(mark.stop);
        return (
          <TapRow key={String(mark.stop)} label={name} selected={on} onPress={() => onPick(mark.stop)} style={{ flexDirection: 'column', alignItems: 'center', width }}>
            <Year width={width} picked={on} months={typeof mark.stop === 'number'} palette={palette} />
            <View style={{ width: NAMED, marginHorizontal: (width - NAMED) / 2 }}>{label(titled && on && typeof mark.stop === 'number' ? name : stopLabel(mark.stop), on, palette)}</View>
          </TapRow>
        );
      })}
    </RowScroll>
  );
}

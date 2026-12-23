import { StyleSheet, View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { COVER_ART } from '@/lib/theme';
import titles from '@/lib/coverTitles.json';

export const COVER_SHAPE = 1.46;
const EM = 1000;
const JOINING = 0.72;
const LARGEST = 46;
const LINE_GAP = 4;
const joins = (line: string) => /^(في|عن|لكل) /.test(line);

type Drawn = { outline: string; box: number[] };
const DRAWN: Readonly<Record<string, Drawn>> = titles;

function titleLines(lines: readonly string[], room: { top: number; width: number; height: number }, middle: number) {
  const drawn = lines.map(line => ({ ...DRAWN[line], share: joins(line) ? JOINING : 1 }));
  const tall = (room.height - LINE_GAP * (lines.length - 1)) / drawn.reduce((sum, { box, share }) => sum + box[3] * share, 0);
  const size = Math.min(LARGEST / EM, tall, ...drawn.map(({ box, share }) => room.width / (box[2] * share)));
  const height = drawn.reduce((sum, { box, share }) => sum + box[3] * share * size, LINE_GAP * (lines.length - 1));
  let y = room.top + (room.height - height) / 2;
  return drawn.map(({ outline, box: [left, top, across, down], share }) => {
    const scale = size * share;
    const place = `translate(${middle - (left + across / 2) * scale} ${y - top * scale}) scale(${scale})`;
    y += down * scale + LINE_GAP;
    return { outline, place };
  });
}

const square = (x: number, y: number, radius: number, turn: number) => `${[0, 1, 2, 3].map(corner => {
  const angle = turn + (corner * Math.PI) / 2;
  return `${corner ? 'L' : 'M'}${x + radius * Math.cos(angle)} ${y + radius * Math.sin(angle)}`;
}).join('')}Z`;
const star = (x: number, y: number, radius: number) => square(x, y, radius, 0) + square(x, y, radius, Math.PI / 4);
const corner = (x: number, y: number, across: number, down: number) =>
  `M${x + across * 20} ${y}Q${x + across * 15} ${y + down * 5} ${x + across * 11} ${y + down * 5}Q${x + across * 11} ${y + down * 11} ${x + across * 5} ${y + down * 11}Q${x + across * 5} ${y + down * 15} ${x} ${y + down * 20}`;

const FRAME = 5;
const INNER = 9;
const TITLE_TOP = 18;
const STAR = 13;
const BY_ROOM = 44;

export default function Cover({ label, onPress, lines, under, color, width, faded = false }: { label: string; onPress?: () => void; lines: readonly string[]; under: readonly string[]; color: string; width: number; faded?: boolean }) {
  const height = Math.round(width * COVER_SHAPE);
  const middle = width / 2;
  const starAt = height - INNER - BY_ROOM - STAR;
  const title = titleLines(lines, { top: TITLE_TOP, width: width - 2 * INNER - 14, height: starAt - STAR - TITLE_TOP - 5 }, middle);
  const gold = COVER_ART.gold;
  return (
    <Tap onPress={onPress} accessibilityRole={onPress ? 'link' : 'image'} accessibilityLabel={label} accessibilityValue={{ text: under.join('، ') }}
      style={({ pressed }) => ({ width, height, borderRadius: 4, overflow: 'hidden', backgroundColor: color, opacity: pressed && onPress ? 0.6 : faded ? 0.5 : 1 })}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Rect x={FRAME} y={FRAME} width={width - 2 * FRAME} height={height - 2 * FRAME} fill="none" stroke={gold} strokeWidth={1.4} />
        <Rect x={INNER} y={INNER} width={width - 2 * INNER} height={height - 2 * INNER} fill="none" stroke={gold} strokeWidth={0.7} />
        <Path d={corner(INNER, INNER, 1, 1) + corner(width - INNER, INNER, -1, 1) + corner(INNER, height - INNER, 1, -1) + corner(width - INNER, height - INNER, -1, -1)} fill="none" stroke={gold} strokeWidth={0.9} />
        <Path d={`${star(middle, starAt, STAR)}${star(middle, starAt, 7)}M${INNER + 9} ${starAt}H${middle - 18}M${middle + 18} ${starAt}H${width - INNER - 9}`} fill="none" stroke={gold} strokeWidth={0.9} />
        {title.map(({ outline, place }) => <G key={place} transform={place}><Path d={outline} fill={gold} /></G>)}
      </Svg>
      <View style={{ position: 'absolute', bottom: INNER, left: INNER, right: INNER, height: BY_ROOM - 4, justifyContent: 'center' }}>
        {under.map((line, i) => (
          <Text key={line} allowFontScaling={false} numberOfLines={under.length > 1 ? 1 : 2} style={{ color: gold, fontSize: i ? 10.5 : 11.5, lineHeight: 16, textAlign: 'center', paddingHorizontal: 4 }}>{line}</Text>
        ))}
      </View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 4, borderWidth: 1, borderColor: COVER_ART.edge }]} />
    </Tap>
  );
}

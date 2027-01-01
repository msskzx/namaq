import { useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, type DerivedValue } from 'react-native-reanimated';
import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';
import { mushafMarkOrder } from '@shared/quran/quranText/markOrder';
import { clearOfPins, LABEL_HALO, leadName, MAP_MARK, onScreen, PIN_JOIN, pinLabel, pinsOf, placeLabels, type LonLat, type MapView, type MapWorld, type PlacedLabel } from '@shared/battles/map';
import { LANDMARKS, PLACES } from '@shared/battles/places';
import { num } from '@shared/quran/arabicNumber';
import type { Palette } from '@/lib/theme';
import TapRow from '@/ui/TapRow';
import { MIN_TAP } from '@/ui/tapSize';
import { HERE_SAID } from '@/ui/hereRow';
import { sharedKind } from '@shared/battles/atlas';
import type { BattleKind } from '@shared/battles/timeline';
import type { NameBox } from '@shared/battles/states';
import { KindIcon } from './KindIcon';

const NEAR = 7;
const FOUND_RING = 19;
const NAMED_FROM = 1.5;
const LABEL_SLACK = 0.25;
const EDGE_ROOM = 4;
const CROWDED = 60;
const UNDER_PIN = 24;

export type PinLook = 'found' | 'lit' | 'quiet' | 'choice' | 'selected' | 'right' | 'wrong';
const DOT: Record<PinLook, number> = { found: 7.5, lit: 7.5, right: 8.5, selected: 7.5, wrong: 7.5, choice: 7.5, quiet: 5 };
const DOT_EDGE = 2;
const KIND_DOT = 12;
const KIND_ICON = 14;
const HALO: Record<PinLook, number> = { found: FOUND_RING + 2, lit: MAP_MARK.litGlow, right: MAP_MARK.litGlow, selected: 15, wrong: 15, choice: 8, quiet: 6 };
const LOOK_ORDER: PinLook[] = ['found', 'right', 'wrong', 'lit', 'selected', 'choice', 'quiet'];
export type MapPlace = { name: string; at: LonLat; look?: PinLook; kind?: BattleKind };

const radiusOf = (look: PinLook, kind?: BattleKind) => (kind ? KIND_DOT : DOT[look]);
export const mapCities = () => LANDMARKS.map(key => PLACES[key].name);
const named = (look: PinLook) => look === 'found' || look === 'lit' || look === 'right' || look === 'wrong';

type Mark = {
  key: string; name: string; text: string; look: PinLook | 'city'; kind?: BattleKind; covered?: boolean;
  world: [number, number]; screen: [number, number]; label: PlacedLabel | null;
};

export function useNearCities(places: readonly MapPlace[]) {
  return useMemo(() => {
    const near = (city: { at: LonLat }) => places.some(place => Math.hypot(place.at[0] - city.at[0], place.at[1] - city.at[1]) < NEAR);
    const pinned = (city: { name: string }) => places.some(place => place.name === city.name && place.look !== 'quiet');
    return LANDMARKS.map(key => PLACES[key]).filter(city => !pinned(city) && near(city));
  }, [places]);
}

export function placeMarks({ places, cities, world, view, width, height, room, dots = false }: {
  dots?: boolean; places: readonly MapPlace[]; cities: readonly { name: string; at: LonLat }[]; world: MapWorld; view: MapView;
  width: number; height: number; room?: { top: number; bottom: number };
}): Mark[] {
  const toWorld = (at: LonLat) => world.at(at);
  const lead = (names: string) => leadName(names.split('، '), mapCities());
  const dotNamed = (pin: { name: string; look: PinLook }) => dots && pin.look === 'quiet' && (view.s >= NAMED_FROM || mapCities().includes(lead(pin.name)));
  const kindAt = (names: string, look: PinLook) => sharedKind(places.filter(place => (place.look ?? 'lit') === look && names.split('، ').includes(place.name)).map(place => place.kind));
  const fromWorld = ([x, y]: readonly [number, number]): [number, number] => [(x - view.x) / view.s, (y - view.y) / view.s];
  const pins = LOOK_ORDER.flatMap(look => pinsOf(places.filter(place => (place.look ?? 'lit') === look)
    .map(place => { const [x, y] = onScreen(view, toWorld(place.at)); return { name: place.name, x, y }; }), PIN_JOIN).map(pin => ({ ...pin, look, kind: kindAt(pin.name, look) })))
    .filter((pin, _, all) => pin.look !== 'quiet' || all.every(other => other.look === 'quiet' || Math.hypot(other.x - pin.x, other.y - pin.y) >= PIN_JOIN));
  const covered = (pin: (typeof pins)[number]) => pin.look !== 'found' && pins.some(other => other.look === 'found' && Math.hypot(other.x - pin.x, other.y - pin.y) < PIN_JOIN);
  let shown = clearOfPins(cities.map(city => { const [x, y] = onScreen(view, toWorld(city.at)); return { name: city.name, x, y }; }),
    pins.map(pin => ({ x: pin.x, y: pin.y, r: radiusOf(pin.look, pin.kind) + DOT_EDGE / 2 })), MAP_MARK.city / 2);
  const labelled = () => placeLabels([
    ...pins.map(pin => ({ x: pin.x, y: pin.y, text: named(pin.look) ? pinLabel(pin.name.split('، '), mapCities()) : dotNamed(pin) ? lead(pin.name) : '', short: lead(pin.name), size: MAP_MARK.pinName, r: HALO[pin.look] })),
    ...shown.map(city => ({ x: city.x, y: city.y, text: city.name, size: MAP_MARK.cityName, r: MAP_MARK.city / 2 })),
  ], width, height, room);
  let labels = labelled();
  for (const [i, pin] of pins.entries()) {
    const away = (city: { x: number; y: number }) => Math.hypot(city.x - pin.x, city.y - pin.y);
    while (named(pin.look) && !covered(pin) && !labels[i] && shown.some(city => away(city) < CROWDED)) {
      const nearest = shown.reduce((a, b) => (away(a) <= away(b) ? a : b));
      shown = shown.filter(city => city !== nearest);
      labels = labelled();
    }
  }
  return [
    ...shown.map((city, i): Mark => ({ key: `city:${city.name}`, name: city.name, text: city.name, look: 'city', screen: [city.x, city.y], world: fromWorld([city.x, city.y]), label: labels[pins.length + i] })),
    ...[...pins.keys()].reverse().map((i): Mark => {
      const pin = pins[i];
      return { key: `${pin.look}:${pin.name}`, name: pin.name, text: pinLabel(pin.name.split('، '), mapCities()), look: pin.look, kind: pin.kind, covered: covered(pin), screen: [pin.x, pin.y], world: fromWorld([pin.x, pin.y]), label: named(pin.look) || dotNamed(pin) ? labels[i] : null };
    }),
  ];
}

export const marksRoom = (marks: readonly Mark[]): NameBox[] => marks.flatMap(({ look, screen: [x, y], label }) => {
  const reach = look === 'city' ? MAP_MARK.city : HALO[look];
  return [[x - reach, y - reach, x + reach, y + reach] as const, ...(label ? [label.box] : [])];
});

function reachOf(look: Mark['look']) {
  return Math.max(MIN_TAP / 2, look === 'city' ? MAP_MARK.city : HALO[look] + DOT_EDGE) + EDGE_ROOM;
}

function boxOf(mark: Mark): [number, number, number, number] {
  const [x, y] = mark.screen;
  const reach = reachOf(mark.look);
  const box: [number, number, number, number] = [x - reach, y - reach, x + reach, y + reach];
  if (!mark.label) return box;
  const [left, top, right, bottom] = mark.label.box;
  const slack = (right - left) * LABEL_SLACK + EDGE_ROOM;
  return [Math.min(box[0], left - slack), Math.min(box[1], top - EDGE_ROOM), Math.max(box[2], right + slack), Math.max(box[3], bottom + EDGE_ROOM)];
}

function Dot({ look, kind, x, y, palette }: { look: PinLook; kind?: BattleKind; x: number; y: number; palette: Palette }) {
  switch (look) {
    case 'quiet': return <Circle cx={x} cy={y} r={DOT.quiet} fill={palette.muted} stroke={palette.paper} strokeWidth={DOT_EDGE} />;
    case 'choice': return <Circle cx={x} cy={y} r={DOT.choice} fill={palette.ink} stroke={palette.paper} strokeWidth={DOT_EDGE} />;
    case 'selected': return <G>
      <Circle cx={x} cy={y} r={15} fill="none" stroke={palette.accent} strokeWidth={2} />
      <Circle cx={x} cy={y} r={DOT[look]} fill={palette.accent} stroke={palette.paper} strokeWidth={DOT_EDGE} />
    </G>;
    case 'right': return <G>
      <Circle cx={x} cy={y} r={16} fill={palette.green} fillOpacity={0.25} />
      <Circle cx={x} cy={y} r={DOT.right} fill={palette.green} stroke={palette.paper} strokeWidth={DOT_EDGE} />
    </G>;
    case 'wrong': return <G>
      <Circle cx={x} cy={y} r={15} fill="none" stroke={palette.miss} strokeWidth={1.5} strokeDasharray="4 4" />
      <Circle cx={x} cy={y} r={DOT[look]} fill={palette.miss} stroke={palette.paper} strokeWidth={DOT_EDGE} />
    </G>;
    case 'found': return <G>
      <Circle cx={x} cy={y} r={MAP_MARK.litGlow} fill={palette.accent} fillOpacity={0.2} />
      <Circle cx={x} cy={y} r={FOUND_RING} fill="none" stroke={palette.accent} strokeWidth={2.5} />
      <Circle cx={x} cy={y} r={radiusOf(look, kind)} fill={palette.accent} stroke={palette.paper} strokeWidth={DOT_EDGE} />
    </G>;
    default: return <G>
      <Circle cx={x} cy={y} r={MAP_MARK.litGlow} fill={palette.accent} fillOpacity={0.2} />
      <Circle cx={x} cy={y} r={radiusOf(look, kind)} fill={palette.accent} stroke={palette.paper} strokeWidth={DOT_EDGE} />
    </G>;
  }
}

function Label({ at, dx, dy, text, size, palette }: { at: PlacedLabel; dx: number; dy: number; text: string; size: number; palette: Palette }) {
  const where = { x: at.x + dx, y: at.y + dy, fontSize: size, textAnchor: at.anchor, fontFamily: 'Amiri' };
  return (
    <G>
      <SvgText {...where} fill={palette.paper} stroke={palette.paper} strokeWidth={LABEL_HALO * 2}>{mushafMarkOrder(text)}</SvgText>
      <SvgText {...where} fill={palette.ink}>{mushafMarkOrder(text)}</SvgText>
    </G>
  );
}

function OneMark({ mark, camera, palette, onPin, places, over }: {
  over?: ReactNode; mark: Mark; camera: DerivedValue<MapView>; palette: Palette; onPin?: (names: string[]) => void; places: readonly MapPlace[];
}) {
  const [left, top, right, bottom] = boxOf(mark);
  const [sx, sy] = mark.screen;
  const [wx, wy] = mark.world;
  const dx = -left, dy = -top;
  const follow = useAnimatedStyle(() => {
    const [x, y] = onScreen(camera.get(), [wx, wy]);
    return { transform: [{ translateX: x }, { translateY: y }] };
  });
  const look = mark.look;
  return (
    <Animated.View pointerEvents="box-none" style={[{ position: 'absolute', left: left - sx, top: top - sy, width: right - left, height: bottom - top }, follow]}>
      <Svg width={right - left} height={bottom - top} style={{ direction: 'ltr' }} pointerEvents="none">
        {look === 'city'
          ? <Rect x={sx + dx - MAP_MARK.city / 2} y={sy + dy - MAP_MARK.city / 2} width={MAP_MARK.city} height={MAP_MARK.city} fill={palette.ink} />
          : !mark.covered && <Dot look={look} kind={mark.kind} x={sx + dx} y={sy + dy} palette={palette} />}
        {mark.label && <Label at={mark.label} dx={dx} dy={dy} text={mark.label.text} size={look === 'city' ? MAP_MARK.cityName : MAP_MARK.pinName} palette={palette} />}
      </Svg>
      {mark.kind && !mark.covered && (
        <View pointerEvents="none" style={{ position: 'absolute', left: sx + dx - KIND_ICON / 2, top: sy + dy - KIND_ICON / 2 }}>
          <KindIcon kind={mark.kind} size={KIND_ICON} color={palette.paper} />
        </View>
      )}
      {over && <View pointerEvents="none" style={{ position: 'absolute', left: sx + dx, top: sy + dy + UNDER_PIN, direction: 'ltr' }}>{over}</View>}
      {onPin && look !== 'city' && (
        <TapRow onPress={() => onPin(mark.name.split('، '))}
          label={look === 'choice' || look === 'selected' ? `موضع ${num(places.findIndex(place => place.name === mark.name.split('، ')[0]) + 1)}` : look === 'found' ? `${mark.name}، ${HERE_SAID}` : mark.name}
          selected={look === 'choice' || look === 'selected' ? look === 'selected' : undefined}
          style={{ position: 'absolute', left: sx + dx - MIN_TAP / 2, top: sy + dy - MIN_TAP / 2, width: MIN_TAP, height: MIN_TAP }} />
      )}
    </Animated.View>
  );
}

export default function MapMarks({ marks, camera, palette, onPin, places, point }: {
  point?: { key?: string; dot: ReactNode };
  marks: readonly Mark[]; camera: DerivedValue<MapView>; palette: Palette; onPin?: (names: string[]) => void; places: readonly MapPlace[];
}) {
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}>
      {marks.map(mark => <OneMark key={mark.key} mark={mark} camera={camera} palette={palette} onPin={onPin} places={places} over={mark.key === point?.key && point.dot} />)}
    </View>
  );
}

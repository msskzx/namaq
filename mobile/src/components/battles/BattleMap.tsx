import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { mushafMarkOrder } from '@shared/quran/quranText/markOrder';
import Svg, { Circle, G, Image as SvgImage, Rect, Text as SvgText } from 'react-native-svg';
import land from '@shared/data/battles/land.json';
import { clearOfPins, coastFrame, LABEL_HALO, MAP_MARK, RELIEF_EXTENT, PIN_JOIN, pinLabel, pinsOf, placeLabels, projector, type Box, type LonLat } from '@shared/battles/map';
import { LANDMARKS, PLACES } from '@shared/battles/places';
import type { Palette } from '@/lib/theme';
import TapRow from '@/ui/TapRow';
import { MIN_TAP } from '@/ui/tapSize';
import { HERE_SAID } from '@/ui/hereRow';
import { num } from '@shared/quran/arabicNumber';

export const MAP_ASPECT = 0.85;
export const FEED_MAP_ASPECT = 0.6;
const ASPECT = MAP_ASPECT;
const NEAR = 7;
const FOUND_RING = 19;

export type PinLook = 'found' | 'lit' | 'quiet' | 'choice' | 'selected' | 'right' | 'wrong';
const DOT: Record<PinLook, number> = { found: 7.5, lit: 7.5, right: 8.5, selected: 7.5, wrong: 7.5, choice: 7.5, quiet: 5 };
const DOT_EDGE = 2;
const HALO: Record<PinLook, number> = { found: FOUND_RING + 2, lit: MAP_MARK.litGlow, right: MAP_MARK.litGlow, selected: 15, wrong: 15, choice: 8, quiet: 6 };
export type MapPlace = { name: string; at: LonLat; look?: PinLook };

const KNOWN = LANDMARKS.map(key => PLACES[key].name);
const RELIEF: Record<Palette['scheme'], number> = {
  dark: require('../../../assets/maps/relief-dark.webp'),
  light: require('../../../assets/maps/relief-light.webp'),
};

export default function BattleMap({ places: given, palette, box: fixed, squeeze, frame, room, onPin, aspect = ASPECT }: {
  places: readonly MapPlace[]; palette: Palette; box?: Box; squeeze?: number; frame?: readonly LonLat[]; room?: { top: number; bottom: number }; onPin?: (names: string[]) => void; aspect?: number;
}) {
  const [width, setWidth] = useState(0);
  const key = given.map(place => `${place.name}@${place.at.join(',')}@${place.look ?? ''}`).join('|');
  const places = useMemo(() => given, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const cities = useMemo(() => {
    const near = (city: { at: LonLat }) => places.some(place => Math.hypot(place.at[0] - city.at[0], place.at[1] - city.at[1]) < NEAR);
    const pinned = (city: { name: string }) => places.some(place => place.name === city.name && place.look !== 'quiet');
    return LANDMARKS.map(key => PLACES[key]).filter(city => !pinned(city) && near(city));
  }, [places]);
  const boxKey = fixed?.join(',');
  const frameKey = frame?.join('|');
  const drawing = useMemo(() => {
    if (!width) return null;
    const box = fixed ?? coastFrame(frame ?? [...places.map(place => place.at), ...cities.map(city => city.at)], aspect, land as unknown as LonLat[][]);
    const { height, at } = projector(box, width, squeeze);
    const order: PinLook[] = ['found', 'right', 'wrong', 'lit', 'selected', 'choice', 'quiet'];
    const pins = order.flatMap(look => pinsOf(places.filter(place => (place.look ?? 'lit') === look)
      .map(place => { const [x, y] = at(place.at); return { name: place.name, x, y }; }), PIN_JOIN).map(pin => ({ ...pin, look })))
      .filter((pin, _, all) => pin.look !== 'quiet' || all.every(other => other.look === 'quiet' || Math.hypot(other.x - pin.x, other.y - pin.y) >= PIN_JOIN));
    const shown = clearOfPins(cities.map(city => { const [x, y] = at(city.at); return { name: city.name, x, y }; }), pins.map(pin => ({ x: pin.x, y: pin.y, r: DOT[pin.look] + DOT_EDGE / 2 })), MAP_MARK.city / 2);
    const named = (look: PinLook) => look === 'found' || look === 'lit' || look === 'right' || look === 'wrong';
    const labels = placeLabels([
      ...pins.map(pin => ({ x: pin.x, y: pin.y, text: named(pin.look) ? pinLabel(pin.name.split('، '), KNOWN) : '', size: MAP_MARK.pinName, r: HALO[pin.look] })),
      ...shown.map(city => ({ x: city.x, y: city.y, text: city.name, size: MAP_MARK.cityName, r: MAP_MARK.city / 2 })),
    ], width, height, room);
    const [left, top] = at([RELIEF_EXTENT[0], RELIEF_EXTENT[3]]);
    const [right, bottom] = at([RELIEF_EXTENT[2], RELIEF_EXTENT[1]]);
    return {
      height, relief: { x: left, y: top, width: right - left, height: bottom - top },
      pins: pins.map((pin, i) => ({ ...pin, label: named(pin.look) ? labels[i] : null, text: pinLabel(pin.name.split('، '), KNOWN) })),
      cities: shown.map((city, i) => ({ ...city, label: labels[pins.length + i] })),
    };
  }, [width, places, cities, boxKey, frameKey, room?.top, room?.bottom, aspect, squeeze]); // eslint-disable-line react-hooks/exhaustive-deps
  const label = (at: { x: number; y: number; anchor: 'start' | 'middle' | 'end' }, text: string, size: number) => {
    const where = { x: at.x, y: at.y, fontSize: size, textAnchor: at.anchor, fontFamily: 'Amiri' };
    return (
      <G>
        <SvgText {...where} fill={palette.paper} stroke={palette.paper} strokeWidth={LABEL_HALO * 2}>{mushafMarkOrder(text)}</SvgText>
        <SvgText {...where} fill={palette.ink}>{mushafMarkOrder(text)}</SvgText>
      </G>
    );
  };
  const dot = (look: PinLook, x: number, y: number) => {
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
        <Circle cx={x} cy={y} r={DOT[look]} fill={palette.accent} stroke={palette.paper} strokeWidth={DOT_EDGE} />
      </G>;
      default: return <G>
        <Circle cx={x} cy={y} r={MAP_MARK.litGlow} fill={palette.accent} fillOpacity={0.2} />
        <Circle cx={x} cy={y} r={DOT[look]} fill={palette.accent} stroke={palette.paper} strokeWidth={DOT_EDGE} />
      </G>;
    }
  };
  return (
    <View onLayout={event => setWidth(Math.round(event.nativeEvent.layout.width))} style={{ width: '100%' }}
      accessibilityRole="image" accessibilityLabel={`خريطة: ${places.filter(place => place.look !== 'choice' && place.look !== 'selected').map(place => place.name).join('، ')}`}>
      {drawing && (
        <Svg width={width} height={drawing.height} style={{ direction: 'ltr' }}>
          <Rect width={width} height={drawing.height} fill={palette.paper} />
          <SvgImage href={RELIEF[palette.scheme]} {...drawing.relief} preserveAspectRatio="none" />
          {drawing.cities.map(({ name, x, y, label: at }) => (
            <G key={name}>
              <Rect x={x - MAP_MARK.city / 2} y={y - MAP_MARK.city / 2} width={MAP_MARK.city} height={MAP_MARK.city} fill={palette.ink} />
              {at && label(at, name, MAP_MARK.cityName)}
            </G>
          ))}
          {[...drawing.pins].reverse().map(({ name, text, x, y, look, label: at }) => (
            <G key={`${look}:${name}`}>
              {dot(look, x, y)}
              {at && label(at, text, MAP_MARK.pinName)}
            </G>
          ))}
        </Svg>
      )}
      {drawing && onPin && drawing.pins.map(({ name, x, y, look }) => (
        <TapRow key={`${look}:${name}`} onPress={() => onPin(name.split('، '))}
          label={look === 'choice' || look === 'selected' ? `موضع ${num(places.findIndex(place => place.name === name.split('، ')[0]) + 1)}` : look === 'found' ? `${name}، ${HERE_SAID}` : name} selected={look === 'choice' || look === 'selected' ? look === 'selected' : undefined}
          style={{ position: 'absolute', left: x - MIN_TAP / 2, top: y - MIN_TAP / 2, width: MIN_TAP, height: MIN_TAP }} />
      ))}
    </View>
  );
}

import type { ReactNode } from 'react';
import { Image, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import { HALF_SHAPE } from '@/ui/SectionDoors';
import { LitRing, SnippetDoor, type SnippetDoorProps } from '@/ui/Snippet';
import { onPicture, type PICTURE_GROUND } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { CAVE, Cave } from './Cave';

export const SHOT_WIDTH = 440;
const SHOTS = {
  mushaf: { height: 655, dark: require('../../../assets/welcome/mushaf-dark.webp'), light: require('../../../assets/welcome/mushaf-light.webp') },
  ayah: { height: 365, dark: require('../../../assets/welcome/ayah-dark.webp'), light: require('../../../assets/welcome/ayah-light.webp') },
  person: { height: 110, dark: require('../../../assets/welcome/person-dark.webp'), light: require('../../../assets/welcome/person-light.webp') },
  ties: { height: 338, dark: require('../../../assets/welcome/ties-dark.webp'), light: require('../../../assets/welcome/ties-light.webp') },
  map: { height: 956, dark: require('../../../assets/welcome/map-dark.webp'), light: require('../../../assets/welcome/map-light.webp') },
} as const satisfies Record<string, { height: number; dark: ImageSourcePropType; light: ImageSourcePropType }>;

export type Size = { width: number; height: number };
export type Rect = Size & { left: number; top: number };
export type Drawn = Size & { palette: Palette; opened?: boolean };

const MUSHAF = { firstLine: 60.5, line: 58.1, lines: 10 };
const MAP_MOST = 610;
const DOOR = { gap: 0.012, wide: 0.23 };
const CARDS = 2 * 0.5 * HALF_SHAPE + 3 * DOOR.gap;
export const MECCA = { x: 0.566, y: 0.6024, from: 0.56, width: 0.138, height: 0.069 } as const;

const shaped = (tall: number) => (most: number, room: number): Size => {
  const width = Math.min(most, room / tall);
  return { width, height: width * tall };
};
const wholeLines = (width: number, room: number): Size => {
  const heights = Array.from({ length: MUSHAF.lines }, (_, line) => (SHOTS.mushaf.height - MUSHAF.firstLine - line * MUSHAF.line) * width / SHOT_WIDTH);
  return { width, height: heights.find(height => height <= room) ?? heights[MUSHAF.lines - 1] };
};

export const shotHeight = (name: keyof typeof SHOTS, width: number) => width * SHOTS[name].height / SHOT_WIDTH;

export function Shot({ name, width, palette, style }: { name: keyof typeof SHOTS; width: number; palette: Palette; style?: { position: 'absolute'; top: number } }) {
  return <Image source={SHOTS[name][palette.scheme]} accessible={false} fadeDuration={0} style={[{ width, height: shotHeight(name, width) }, style]} />;
}

export function ShotBand({ name, from, to, width, palette }: { name: keyof typeof SHOTS; from: number; to: number; width: number; palette: Palette }) {
  const each = width / SHOT_WIDTH;
  return <View style={{ width, height: (to - from) * each, overflow: 'hidden' }}><Shot name={name} width={width} palette={palette} style={{ position: 'absolute', top: -from * each }} /></View>;
}

const Mushaf = ({ width, height, palette }: Drawn) => <Shot name="mushaf" width={width} palette={palette} style={{ position: 'absolute', top: height - shotHeight('mushaf', width) }} />;

type Door = Omit<SnippetDoorProps, 'width' | 'height'>;
export const AYAH_DOORS: readonly Door[] = [
  { art: 'tafsir', label: 'تفسيرها', line: 'السعدي' }, { on: true, art: 'caliphs', label: 'من تشير إليه', line: 'أبو بكر الصديق' },
  { art: 'words', label: 'كلماتها' }, { art: 'irab', label: 'إعرابها' },
];
export const TO_PERSON = AYAH_DOORS.findIndex(door => door.on);
export const PLACES: Door = { on: true, art: 'atlas', label: 'أماكنه' };

export const doorAt = (width: number, nth: number): Rect => {
  const gap = width * DOOR.gap;
  const half = { width: (width - 3 * gap) / 2, height: width * HALF_SHAPE / 2 };
  return { ...half, left: nth % 2 ? gap : 2 * gap + half.width, top: shotHeight('ayah', width) + Math.floor(nth / 2) * (half.height + gap) };
};
export const placesAt = (width: number): Rect => {
  const gap = width * DOOR.gap;
  return { left: gap, top: shotHeight('person', width) + shotHeight('ties', width), width: width - 2 * gap, height: width * DOOR.wide };
};
export const at = ({ left, top }: Rect): ViewStyle => ({ position: 'absolute', left, top });

const Ayah = ({ width, palette, opened }: Drawn) => (
  <>
    <Shot name="ayah" width={width} palette={palette} />
    {AYAH_DOORS.map((door, nth) => {
      const spot = doorAt(width, nth);
      return opened && door.on ? null : <View key={door.label} style={[at(spot), door.on && { zIndex: 1 }]}><SnippetDoor {...door} width={spot.width} height={spot.height} /></View>;
    })}
  </>
);

const Person = ({ width, palette, opened }: Drawn) => {
  const spot = placesAt(width);
  return (
    <>
      <Shot name="person" width={width} palette={palette} />
      <Shot name="ties" width={width} palette={palette} />
      {opened ? null : <View style={at(spot)}><SnippetDoor {...PLACES} width={spot.width} height={spot.height} /></View>}
    </>
  );
};

export const mapTop = (width: number, height: number) => height * MECCA.from - shotHeight('map', width) * MECCA.y;
export const meccaAt = (width: number, height: number): Rect => {
  const ring = { width: width * MECCA.width, height: width * MECCA.height };
  return { ...ring, left: width * MECCA.x - ring.width / 2, top: height * MECCA.from - ring.height / 2 };
};

const Mecca = ({ width, height, palette }: Drawn) => {
  const ring = meccaAt(width, height);
  return (
    <>
      <Shot name="map" width={width} palette={palette} style={{ position: 'absolute', top: mapTop(width, height) }} />
      <LitRing width={ring.width} height={ring.height} style={at(ring)} />
    </>
  );
};

export type Stop = { title: string; line: string; go: string; ground?: keyof typeof PICTURE_GROUND; size: (width: number, room: number) => Size; Draw: (drawn: Drawn) => ReactNode };
export const STOPS: readonly Stop[] = [
  { title: 'ابدأ من آية', line: 'المس الآية المضاءة.', go: 'تابع الرحلة', size: wholeLines, Draw: Mushaf },
  { title: 'افهم معناها', line: 'واعرف من تشير إليه. المس اسمه.', go: 'تابع الرحلة', ground: 'mushaf', size: shaped(SHOTS.ayah.height / SHOT_WIDTH + CARDS), Draw: Ayah },
  { title: 'تعرّف إلى أبي بكر رضي الله عنه', line: 'أهله وصلاته. المس أماكنه.', go: 'تابع الرحلة', ground: 'ties', size: shaped((SHOTS.person.height + SHOTS.ties.height) / SHOT_WIDTH + DOOR.wide + DOOR.gap), Draw: Person },
  { title: 'انظر أين الغار', line: 'في جبل ثور قرب مكة. المس مكة.', go: 'تابع الرحلة', size: (width, room) => ({ width, height: Math.min(room, MAP_MOST) }), Draw: Mecca },
  { title: 'وشاهد قصة الغار', line: 'ما قاله أبو بكر رضي الله عنه، وجواب النبي ﷺ.', go: 'تابع', size: shaped(CAVE.tall), Draw: Cave },
];

export const groundOf = (stop: Stop, palette: Palette) => (stop.ground ? onPicture(palette, stop.ground) : palette);

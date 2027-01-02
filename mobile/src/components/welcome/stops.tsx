import type { ReactNode } from 'react';
import { Image, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import { HALF_SHAPE } from '@/ui/SectionDoors';
import { FadeEdge } from '@/ui/FadeCut';
import { LitRing, SnippetDoor, type SnippetDoorProps } from '@/ui/Snippet';
import { onPicture, type PICTURE_GROUND } from '@/lib/palette';
import type { Palette } from '@/lib/theme';
import { tafsirLine } from '@/lib/tafsirLine';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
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

const MUSHAF = { from: 2.4, fades: 66 };
const MAP_MOST = 610;
const DOOR_GAP = 0.012;
const FADING = 0.62 * HALF_SHAPE / 2;
const CARDS = HALF_SHAPE + 3 * DOOR_GAP + FADING;
export const MECCA = { x: 0.566, y: 0.6024, from: 0.56, width: 0.138, height: 0.069 } as const;

const shaped = (tall: number) => (most: number, room: number): Size => {
  const width = Math.min(most, room / tall);
  return { width, height: width * tall };
};

export const shotHeight = (name: keyof typeof SHOTS, width: number) => width * SHOTS[name].height / SHOT_WIDTH;

export function Shot({ name, width, palette, style }: { name: keyof typeof SHOTS; width: number; palette: Palette; style?: { position: 'absolute'; top: number } }) {
  return <Image source={SHOTS[name][palette.scheme]} accessible={false} fadeDuration={0} style={[{ width, height: shotHeight(name, width) }, style]} />;
}

export function ShotBand({ name, from, to, width, palette }: { name: keyof typeof SHOTS; from: number; to: number; width: number; palette: Palette }) {
  const each = width / SHOT_WIDTH;
  return <View style={{ width, height: (to - from) * each, overflow: 'hidden' }}><Shot name={name} width={width} palette={palette} style={{ position: 'absolute', top: -from * each }} /></View>;
}

const Mushaf = ({ width, height, palette }: Drawn) => (
  <>
    <Shot name="mushaf" width={width} palette={palette} style={{ position: 'absolute', top: height - shotHeight('mushaf', width) }} />
    <FadeEdge side="top" height={MUSHAF.fades * width / SHOT_WIDTH} tone={palette.paper} palette={palette} />
  </>
);

type Door = Omit<SnippetDoorProps, 'width' | 'height'>;
export const AYAH_DOORS: readonly Door[] = [
  { art: 'tafsir', label: 'تفسيرها', get line() { return tafsirLine(tafsirSadiOf('9:40')!); } }, { on: true, art: 'caliphs', label: 'من تشير إليه', line: 'أبو بكر الصديق' },
  { art: 'words', label: 'كلماتها', line: 'شرح كلماتها' }, { art: 'irab', label: 'إعرابها', line: 'إعراب كل كلمة' },
  { art: 'order', label: 'مسار السورة', line: 'موضوعات السورة' }, { art: 'mushaf', label: 'في المصحف', line: 'الصفحة ١٩٣' },
];
export const TO_PERSON = AYAH_DOORS.findIndex(door => door.on);
export const PERSON_DOORS: readonly Door[] = [
  { art: 'person', label: 'مناقبه', line: 'ما جاء في فضله' }, { art: 'looks', label: 'صفته', line: 'هيئته وملامحه' },
  { on: true, art: 'atlas', label: 'أماكنه', line: 'مواضع من حياته' }, { art: 'nasab', label: 'نسبه', line: 'آباؤه وأجداده' },
  { art: 'titles', label: 'ألقابه', line: 'أسماء عُرف بها' }, { art: 'ayat', label: 'آيات فيه', line: 'أشار إليه القرآن' },
];
export const TO_MAP = PERSON_DOORS.findIndex(door => door.on);

const doorUnder = (top: number, width: number, nth: number): Rect => {
  const gap = width * DOOR_GAP;
  const half = { width: (width - 3 * gap) / 2, height: width * HALF_SHAPE / 2 };
  return { ...half, left: nth % 2 ? gap : 2 * gap + half.width, top: top + Math.floor(nth / 2) * (half.height + gap) };
};
export const doorAt = (width: number, nth: number) => doorUnder(shotHeight('ayah', width), width, nth);
export const personDoorAt = (width: number, nth: number) => doorUnder(shotHeight('person', width) + shotHeight('ties', width), width, nth);
export const at = ({ left, top }: Rect): ViewStyle => ({ position: 'absolute', left, top });

export const MoreBelow = ({ width, palette }: { width: number; palette: Palette }) => <FadeEdge side="bottom" height={FADING * width} tone={palette.paper} palette={palette} />;

const doorsOf = (doors: readonly Door[], spotAt: typeof doorAt, width: number, opened?: boolean) => doors.map((door, nth) => {
  const spot = spotAt(width, nth);
  return opened && door.on ? null : <View key={door.label} style={[at(spot), door.on && { zIndex: 1 }]}><SnippetDoor {...door} width={spot.width} height={spot.height} /></View>;
});

const Ayah = ({ width, palette, opened }: Drawn) => (
  <>
    <Shot name="ayah" width={width} palette={palette} />
    {doorsOf(AYAH_DOORS, doorAt, width, opened)}
    <MoreBelow width={width} palette={palette} />
  </>
);

const Person = ({ width, palette, opened }: Drawn) => (
  <>
    <Shot name="person" width={width} palette={palette} />
    <Shot name="ties" width={width} palette={palette} />
    {doorsOf(PERSON_DOORS, personDoorAt, width, opened)}
    <MoreBelow width={width} palette={palette} />
  </>
);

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

export type Stop = { title: string; line: string; bare?: boolean; ground?: keyof typeof PICTURE_GROUND; size: (width: number, room: number) => Size; Draw: (drawn: Drawn) => ReactNode };
export const STOPS: readonly Stop[] = [
  { title: 'ابدأ من آية', line: 'المس الآية المضاءة.', bare: true, size: shaped((SHOTS.mushaf.height - MUSHAF.from) / SHOT_WIDTH), Draw: Mushaf },
  { title: 'افهم معناها', line: 'واعرف من تشير إليه. المس اسمه.', ground: 'mushaf', size: shaped(SHOTS.ayah.height / SHOT_WIDTH + CARDS), Draw: Ayah },
  { title: 'تعرّف إلى أبي بكر رضي الله عنه', line: 'أهله وصلاته. المس «أماكنه».', ground: 'ties', size: shaped((SHOTS.person.height + SHOTS.ties.height) / SHOT_WIDTH + CARDS), Draw: Person },
  { title: 'انظر أين الغار', line: 'في جبل ثور قرب مكة. المس مكة.', size: (width, room) => ({ width, height: Math.min(room, MAP_MOST) }), Draw: Mecca },
  { title: 'وشاهد قصة الغار', line: 'رواها أبو بكر رضي الله عنه. المس الصورة.', size: shaped(CAVE.tall), Draw: Cave },
];

export const groundOf = (stop: Stop, palette: Palette) => (stop.ground ? onPicture(palette, stop.ground) : palette);

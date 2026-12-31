import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { Image, ScrollView, View, type ImageSourcePropType } from 'react-native';
import { ArrowLeft, Check } from 'lucide-react-native';
import { newVisit } from '@shared/feedSeen';
import { interestsAsked } from '@shared/interests';
import { Text } from '@/ui/Text';
import { FullScreen } from '@/ui/Sheet';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import Snippet, { LitRing, SnippetDoor } from '@/ui/Snippet';
import { HALF_SHAPE, HalfDoors } from '@/ui/SectionDoors';
import { DOOR_GAP } from '@/ui/PictureDoor';
import type { HeadArt } from '@/ui/headArt';
import { ON_PICTURE, PAGE_GUTTER, type Palette } from '@/lib/theme';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { onPicture, type PICTURE_GROUND } from '@/lib/palette';
import { SCENE_SOURCE } from '@/lib/welcome';

const SHOT_WIDTH = 440;
const SHOTS = {
  mushaf: { height: 655, dark: require('../../assets/welcome/mushaf-dark.webp'), light: require('../../assets/welcome/mushaf-light.webp') },
  ayah: { height: 365, dark: require('../../assets/welcome/ayah-dark.webp'), light: require('../../assets/welcome/ayah-light.webp') },
  person: { height: 110, dark: require('../../assets/welcome/person-dark.webp'), light: require('../../assets/welcome/person-light.webp') },
  ties: { height: 338, dark: require('../../assets/welcome/ties-dark.webp'), light: require('../../assets/welcome/ties-light.webp') },
  map: { height: 956, dark: require('../../assets/welcome/map-dark.webp'), light: require('../../assets/welcome/map-light.webp') },
  scene: { height: 850, dark: require('../../assets/welcome/scene.webp'), light: require('../../assets/welcome/scene.webp') },
} as const satisfies Record<string, { height: number; dark: ImageSourcePropType; light: ImageSourcePropType }>;

const ROOM = { head: 78, button: 50, gap: 12, bottom: 16 };
const roomFor = (height: number) => height - ROOM.head - ROOM.button - 2 * ROOM.gap - ROOM.bottom;

type Size = { width: number; height: number };
const MUSHAF = { firstLine: 60.5, line: 58.1, lines: 10 };
const MAP_MOST = 620;
const DOOR = { gap: 0.012, wide: 0.23 };
const CARDS = 2 * 0.5 * HALF_SHAPE + 3 * DOOR.gap;
const shaped = (tall: number) => (most: number, room: number): Size => {
  const width = Math.min(most, room / tall);
  return { width, height: width * tall };
};
const wholeLines = (width: number, room: number): Size => {
  const heights = Array.from({ length: MUSHAF.lines }, (_, line) => (SHOTS.mushaf.height - MUSHAF.firstLine - line * MUSHAF.line) * width / SHOT_WIDTH);
  return { width, height: heights.find(height => height <= room) ?? heights[MUSHAF.lines - 1] };
};
const BADR = { x: 0.4557, y: 0.5447, from: '60%', width: 0.132, height: 0.068 } as const;

const MORE: readonly { label: string; art: HeadArt }[] = [
  { label: 'الحديث', art: 'hadith' }, { label: 'التراجم', art: 'people' },
  { label: 'قصص الأنبياء', art: 'prophets' }, { label: 'السيرة', art: 'stories' },
  { label: 'الغزوات', art: 'battles' }, { label: 'المتشابهات', art: 'trees' },
  { label: 'النسب', art: 'nasab' }, { label: 'العلاقات', art: 'ties' },
  { label: 'المعجم', art: 'lexicon' }, { label: 'الأربعون النووية', art: 'forty' },
  { label: 'الأذكار', art: 'adhkar' }, { label: 'الاختبارات', art: 'quiz' },
];

type Drawn = { width: number; palette: Palette };

function Shot({ name, width, palette, style }: Drawn & { name: keyof typeof SHOTS; style?: { position: 'absolute'; bottom?: number; top?: number | `${number}%`; marginTop?: number } }) {
  const shot = SHOTS[name];
  return <Image source={shot[palette.scheme]} accessible={false} fadeDuration={0} style={[{ width, height: width * shot.height / SHOT_WIDTH }, style]} />;
}

const Mushaf = (drawn: Drawn) => <Shot name="mushaf" {...drawn} style={{ position: 'absolute', bottom: 0 }} />;

const Ayah = ({ width, palette }: Drawn) => {
  const gap = width * DOOR.gap;
  const half = { width: (width - 3 * gap) / 2, height: width * HALF_SHAPE / 2 };
  return (
    <>
      <Shot name="ayah" width={width} palette={palette} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap, paddingHorizontal: gap }}>
        <SnippetDoor art="tafsir" label="تفسيرها" line="السعدي" {...half} />
        <SnippetDoor on art="caliphs" label="من تشير إليه" line="أبو بكر الصديق" {...half} />
        <SnippetDoor art="words" label="كلماتها" {...half} />
        <SnippetDoor art="irab" label="إعرابها" {...half} />
      </View>
    </>
  );
};

const Person = ({ width, palette }: Drawn) => {
  const gap = width * DOOR.gap;
  return (
    <>
      <Shot name="person" width={width} palette={palette} />
      <Shot name="ties" width={width} palette={palette} />
      <View style={{ paddingHorizontal: gap }}><SnippetDoor on art="atlas" label="أماكنه" width={width - 2 * gap} height={width * DOOR.wide} /></View>
    </>
  );
};

const Badr = ({ width, palette }: Drawn) => {
  const height = width * SHOTS.map.height / SHOT_WIDTH;
  return (
    <>
      <Shot name="map" width={width} palette={palette} style={{ position: 'absolute', top: BADR.from, marginTop: -height * BADR.y }} />
      <LitRing width={width * BADR.width} height={width * BADR.height} style={{ position: 'absolute', top: BADR.from, left: width * (BADR.x - BADR.width / 2), marginTop: -width * BADR.height / 2 }} />
    </>
  );
};

const SOURCE = 0.035;
const Scene = ({ width, palette }: Drawn) => (
  <>
    <Shot name="scene" width={width} palette={palette} style={{ position: 'absolute', top: 0 }} />
    <Text style={{ position: 'absolute', bottom: 6, right: 14, color: ON_PICTURE.ink, fontSize: width * SOURCE, lineHeight: width * SOURCE * 1.6 }}>{SCENE_SOURCE}</Text>
  </>
);

type Stop = { title: string; line: string; go: string; ground?: keyof typeof PICTURE_GROUND; size: (width: number, room: number) => Size; Draw: (drawn: Drawn) => ReactNode };
const STOPS: readonly Stop[] = [
  { title: 'ابدأ من آية', line: 'المس الآية المضاءة.', go: 'تابع الرحلة', size: wholeLines, Draw: Mushaf },
  { title: 'افهم معناها', line: 'واعرف من تشير إليه. المس اسمه.', go: 'تابع الرحلة', ground: 'mushaf', size: shaped(SHOTS.ayah.height / SHOT_WIDTH + CARDS), Draw: Ayah },
  { title: 'تعرّف إلى أبي بكر رضي الله عنه', line: 'أهله وصلاته. المس أماكنه.', go: 'تابع الرحلة', ground: 'ties', size: shaped((SHOTS.person.height + SHOTS.ties.height) / SHOT_WIDTH + DOOR.wide + DOOR.gap), Draw: Person },
  { title: 'انظر أين شهد بدرًا', line: 'المس بدرًا على الخريطة.', go: 'تابع الرحلة', size: (width, room) => ({ width, height: Math.min(room, MAP_MOST) }), Draw: Badr },
  { title: 'وشاهد قصة مرسومة', line: 'عبد الله بن عتيك رضي الله عنه عند حصن أبي رافع.', go: 'تابع', size: shaped(1.38), Draw: Scene },
];
const LAST = STOPS.length;
const STEPS = Array.from({ length: LAST + 1 }, (_, i) => i);
const NAMES = [...STOPS.map(stop => stop.title), 'ستجد أيضًا'];

function Heading({ title, line, palette }: { title: string; line: string; palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, lineHeight: 40, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
      <Text style={{ color: palette.muted, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{line}</Text>
    </View>
  );
}

const Page = ({ children }: { children: ReactNode }) => (
  <ScrollView contentContainerStyle={{ flexGrow: 1, paddingHorizontal: PAGE_GUTTER, paddingBottom: ROOM.bottom, gap: ROOM.gap }}>{children}</ScrollView>
);

const cardsThatFit = ({ width, height }: Size) => 2 * Math.max(3, Math.floor((roomFor(height) + DOOR_GAP) / (Math.round((width - DOOR_GAP) / 2 * HALF_SHAPE) + DOOR_GAP)));

function StopPage({ stop, page, onNext, palette }: { stop: Stop; page: Size; onNext: () => void; palette: Palette }) {
  const { title, line, go, ground, size, Draw } = stop;
  const { width, height } = size(page.width - 2 * PAGE_GUTTER - 2, roomFor(page.height));
  const drawn = ground ? onPicture(palette, ground) : palette;
  return (
    <Page>
      <Heading title={title} line={line} palette={palette} />
      <Snippet label={line} onPress={onNext} width={width} height={height} palette={drawn}><Draw width={width} palette={drawn} /></Snippet>
      <View style={{ marginTop: 'auto' }}><Button big variant="primary" Icon={ArrowLeft} label={go} onPress={onNext} /></View>
    </Page>
  );
}

export default function Welcome({ palette }: { palette: Palette }) {
  const asked = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const [step, setStep] = useState(0);
  useOnChange([asked], () => { if (!asked) setStep(0); });
  const done = () => { interestsAsked.write(); newVisit(); };
  return (
    <FullScreen open={!asked} onClose={done} title="" end="تخطَّ" palette={palette}>
      <StepDots names={NAMES} at={step} onPick={setStep} palette={palette} />
      <Pager data={STEPS} index={step} onIndex={setStep} keyOf={String} renderPage={(at, page) => at < LAST
        ? <StopPage stop={STOPS[at]} page={page} onNext={() => setStep(at + 1)} palette={palette} />
        : <Page>
          <Heading title="ستجد أيضًا" line="ابدأ الآن، وغيّر ما يظهر لك متى شئت." palette={palette} />
          <HalfDoors links={MORE.slice(0, cardsThatFit(page))} across={2} />
          <View style={{ marginTop: 'auto' }}><Button big variant="primary" Icon={Check} label="ابدأ" onPress={done} /></View>
        </Page>} />
    </FullScreen>
  );
}

import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedRef, useDerivedValue, useReducedMotion, useScrollOffset, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION, gharibPage } from '@shared/quran/gharib';
import { drawnName, drawnRange, hadithBook, hadithPlace, ofHadith, pageAyat, pageKeys, pageNames, type AyatScene, type DrawnPage, type DrawnScene as Scene, type HadithPage, type HadithScene } from '@shared/scenes/drawn';
import { hadithPassage } from '@shared/scenes/drawn/hadith';
import { drawnMeanings, type PlacedMeaning } from '@shared/scenes/drawn/meanings';
import { LIVE_SHOTS } from '@shared/scenes/live';
import { brushed, gust } from '@shared/scenes/live/growth';
import { surahName } from '@shared/quran/surahNames';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import Card, { useInsideCard } from '@/ui/Card';
import IconButton, { StandardButton } from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import Preserved from '@/ui/Preserved';
import Shade from '@/ui/Shade';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import StepDots from '@/ui/StepDots';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { ayahMushafWords } from '@/lib/mushaf';
import { hadithRoutes } from '@/lib/drawnHadith';
import { useSceneSound } from '@/lib/hooks/useSceneSound';
import { sceneSounds } from '@/lib/settings';
import { shareCard } from '@/lib/shareImage';
import { BACK_EDGE_SLOP } from '@/lib/stackOptions';
import { dark, DRAWN_ART, ForcePalette, light, PAGE_GUTTER, type Palette } from '@/lib/theme';
import { goTo, pushPage } from '@/lib/ways';
import AyahFlow, { AyahWords, flowLine, QuranWord } from './quran/text/AyahFlow';
import AyahSheet, { type AyahSheetOpen } from './AyahSheet';
import { DRAWN_ASSETS } from './scenes/drawn';
import DrawnArt from './scenes/DrawnArt';
import type { Brush } from './scenes/DrawnSkia';
import Pinned from './scenes/Pinned';
import SoundButton from './scenes/SoundButton';
import SceneWay from './scenes/SceneWay';
import { drawnPageLinks } from '@shared/scenes/links';
import { useSceneHeight } from './scenes/sceneHeight';

const SIDE = 44;
const BAR = 88;
const BUTTONS = 66;
const ZOOM = 1.2;
const TURN = 14;
const WORDS_ROOM = 0.44;

export const openDrawn = (scene: Scene) => pushPage({ pathname: '/scene', params: { id: scene.id } });

export function drawnSourceList(scene: Scene) {
  if (ofHadith(scene)) return sourcesOf([{ ...hadithBook(scene), at: num(scene.hadith) }]).map(source => ({ ...source, fit: [hadithPlace(scene)] }));
  const meanings = scene.pages.flatMap(page => drawnMeanings(scene, page));
  const book = (id: PlacedMeaning['says']['book']) => {
    const held = meanings.filter(each => each.says.book === id);
    return held.filter((each, i) => held.findIndex(other => other.id === each.id) === i);
  };
  const [mushaf, ...books] = sourcesOf([
    { book: MUSHAF_BOOK, at: `${surahName(scene.surah)} ${drawnRange(scene)}` },
    ...book('gharib').map(each => ({ book: GHARIB_BOOK, author: 'ابن قتيبة', edition: GHARIB_EDITION, at: `ص ${num(each.page)}`, url: gharibPage(each) })),
    ...book('mufradat').map(each => ({ book: MUFRADAT_BOOK, author: 'الراغب الأصفهاني', edition: MUFRADAT_EDITION, at: `ص ${num(each.page)}` })),
  ]);
  return [{ ...mushaf, fit: [`سورة ${drawnName(scene)}`] }, ...books];
}

function Meaning({ meaning, page, onOpen }: { meaning: PlacedMeaning; page: DrawnPage; onOpen: () => void }) {
  const ink = page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  return (
    <TapRow onPress={onOpen} hint="يفتح معنى الكلمة وتفسير الآية"
      style={{ flexWrap: 'wrap', alignItems: 'center', columnGap: 10 }}>
      <QuranWord look={{ color: page.darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft }}>{meaning.phrase}</QuranWord>
      <Preserved passage={meaning.says} quran={ink} selectable={false} style={{ color: ink, fontSize: 20, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </TapRow>
  );
}

const groundOf = (darkInk: boolean) => (darkInk ? DRAWN_ART.boxOnLight : DRAWN_ART.boxOnDark);

function Sources({ sources, label, darkInk }: { sources: ReturnType<typeof sourcesOf>; label?: string; darkInk: boolean }) {
  return <Shade fill={groundOf(darkInk)} style={{ paddingVertical: 4 }}><SourceLine sources={sources} label={label} palette={darkInk ? light : dark} /></Shade>;
}

function AyatWords({ scene, page, last, onOpen }: { scene: AyatScene; page: DrawnPage; last: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const keys = pageKeys(scene, page);
  const soft = page.darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft;
  const ground = groundOf(page.darkInk);
  const [mushaf, ...books] = last ? drawnSourceList(scene) : [];
  return (
    <View style={{ gap: 22 }}>
      <AyahFlow menu={keys} color={page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark} center zoom={ZOOM} style={{ alignSelf: 'stretch' }}>
        {pageAyat(scene, page).flatMap(({ key, skip, until, ends }) => [
          ...ayahMushafWords(key).slice(skip, until).map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: skip + i }}>{`${word} `}</AyahWords>),
          ...(ends ? [<AyahWords key={key}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>] : []),
        ])}
      </AyahFlow>
      {page.meanings.length ? (
        <Shade fill={ground} edge={soft} style={{ gap: 0, paddingBottom: 4 }}>
          <Text style={{ color: soft, fontSize: 14, textAlign: 'right' }}>معاني الكلمات</Text>
          {drawnMeanings(scene, page).map(meaning => (
            <Meaning key={`${meaning.key}/${meaning.word}`} meaning={meaning} page={page} onOpen={() => onOpen({ key: meaning.key, part: 'meaning', word: meaning.word })} />
          ))}
        </Shade>
      ) : null}
      {last ? <Sources sources={[...books, mushaf]} darkInk={page.darkInk} /> : null}
    </View>
  );
}

function HadithWords({ scene, page, last, room }: { scene: HadithScene; page: HadithPage; last: boolean; room: number }) {
  const [size, setSize] = useState(page.isnad ? 22 : 27);
  const ink = page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark;
  return (
    <View style={{ gap: 14 }}>
      <View onLayout={({ nativeEvent: { layout } }) => { if (layout.height > room) setSize(size * Math.sqrt(room / layout.height) * 0.98); }}>
        <Preserved passage={hadithPassage(scene, page, hadithRoutes)} quran={ink} selectable={false} style={{ color: ink, fontSize: size, lineHeight: size * 1.8, textAlign: 'right', writingDirection: 'rtl' }} />
        {last && !scene.whole ? <Text accessible={false} style={{ color: ink, fontSize: size, textAlign: 'right' }}>…</Text> : null}
      </View>
      {last ? <Sources sources={drawnSourceList(scene)} label={hadithPlace(scene)} darkInk={page.darkInk} /> : null}
    </View>
  );
}

function Touch({ index, length, width, brush }: { index: number; length: number; width: number; brush: Brush }) {
  const { grown, wind, held } = brush;
  const pan = Gesture.Pan().activeOffsetX([-TURN, TURN]).failOffsetY([-TURN, TURN]).hitSlop(BACK_EDGE_SLOP)
    .onStart(() => { held.set(true); })
    .onChange(({ changeX, velocityX }) => {
      grown.set(grown.get().map((each, i) => (i === index ? brushed(each, length, changeX / width) : each)));
      wind.set(gust(velocityX));
    })
    .onFinalize(() => { held.set(false); });
  return <GestureDetector gesture={pan}><View testID={`picture-${index}`} style={StyleSheet.absoluteFill} accessible={false} /></GestureDetector>;
}

function Sounding({ scene, page }: { scene: Scene; page: number }) {
  const [loud] = sceneSounds.use();
  useSceneSound(DRAWN_ASSETS[scene.id].sound, scene.pages, page, loud);
  return null;
}

export default function DrawnScene({ scene }: { scene: Scene }) {
  const { pages } = scene;
  const last = pages.length - 1;
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height: screen, fontScale } = useWindowDimensions();
  const [height, setHeight] = useState(screen);
  const [page, setPage] = useState(0);
  const [sheet, setSheet] = useState<AyahSheetOpen | null>(null);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const assets = DRAWN_ASSETS[scene.id];
  const shots = LIVE_SHOTS[scene.id];
  const at = useDerivedValue(() => Math.max(0, Math.min(last, scroll.get() / height)));
  const grown = useSharedValue(shots.map(shot => (still ? shot.length : 0)));
  const wind = useSharedValue(0);
  const held = useSharedValue(false);
  const brush = { grown, wind, held };
  useAnimatedReaction(() => Math.round(at.get()), (now, before) => {
    if (now !== before) scheduleOnRN(setPage, now);
  });
  const name = drawnName(scene);
  const names = pageNames(scene);
  const dotsTop = insets.top + BUTTONS;
  const palette = pages[page].darkInk ? light : dark;
  return (
    <ForcePalette value={palette}>
      <View style={{ flex: 1, backgroundColor: pages[page].darkInk ? DRAWN_ART.cream : DRAWN_ART.black }} accessibilityLabel={`${name}: ${names[page]}`}>
        <DrawnArt assets={assets} shots={shots} at={at} page={page} width={width} height={height} brush={brush} still={still} />
        {still ? null : <Sounding scene={scene} page={page} />}
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} showsVerticalScrollIndicator={false} decelerationRate="fast"
          snapToOffsets={pages.map((_, i) => i * height)} snapToEnd={false}
          onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
          {names.map((each, i) => (
            <Pinned key={each} index={i} last={last} here={i === page} scroll={scroll} height={height}>
              {still ? null : <Touch index={i} length={shots[i].length} width={width} brush={brush} />}
              <View style={{ paddingTop: insets.top + BAR, paddingHorizontal: SIDE }}>
                {ofHadith(scene)
                  ? <HadithWords key={`${fontScale}/${height}`} scene={scene} page={scene.pages[i]} last={i === last} room={height * WORDS_ROOM - insets.top - BAR} />
                  : <AyatWords scene={scene} page={scene.pages[i]} last={i === last} onOpen={setSheet} />}
              </View>
            </Pinned>
          ))}
        </Animated.ScrollView>
        <View style={{ position: 'absolute', left: 0, top: dotsTop, bottom: insets.bottom, justifyContent: 'center' }}>
          <StepDots column room={height - dotsTop - insets.bottom} names={names} at={page} onPick={k => ref.current?.scrollTo({ y: k * height, animated: !still })}
            palette={{ ...palette, highlight: pages[page].darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft }} />
        </View>
        <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <StandardButton kind="back" label="رجوع" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo('/scenes'))} />
          <View style={{ flex: 1 }} />
          <SceneWay links={drawnPageLinks(scene, page)} />
          {still ? null : <SoundButton of="المشهد" />}
          <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${name}`} onPress={() => shareDrawn(scene, palette)} />
        </View>
        <AyahSheet open={sheet} onClose={() => setSheet(null)} palette={dark} />
      </View>
    </ForcePalette>
  );
}

const AYAH_LINES = 2;

export function DrawnCard({ scene, palette, width, onPress, sources = false, bleed = false }: { scene: Scene; palette: Palette; width: number; onPress?: () => void;
  sources?: boolean; bleed?: boolean }) {
  const inside = useInsideCard();
  const height = useSceneHeight(width, AYAH_LINES);
  const name = drawnName(scene);
  const assets = DRAWN_ASSETS[scene.id];
  const key = ofHadith(scene) ? '' : pageKeys(scene, scene.pages[assets.coverPage])[0];
  const picture = (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: DRAWN_ART.black }}>
      <Image source={assets.cover} style={{ width, height }} resizeMode="cover" accessible={false} />
    </View>
  );
  const body = (
    <View style={{ gap: 10 }}>
      {bleed && inside ? picture : <Card palette={palette} pad={0} clip bleed={bleed}>{picture}</Card>}
      <View style={{ minHeight: sources || inside || ofHadith(scene) ? undefined : AYAH_LINES * flowLine(width), paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>
        {ofHadith(scene) ? <Text style={{ color: palette.ink, fontSize: 20, textAlign: 'right' }}>{name}</Text>
          : <AyahFlow menu={key} color={palette.ink} lines={sources ? undefined : AYAH_LINES} fades={!sources} ground={inside ? palette.card : palette.paper}>{ayahMushafWords(key).map((word, i) => <AyahWords key={i}>{`${word} `}</AyahWords>)}</AyahFlow>}
      </View>
    </View>
  );
  const card = onPress ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${name}`} style={{ flexDirection: 'column' }}>{body}</TapRow> : body;
  return sources ? <View style={{ gap: 6 }}>{card}<SourceLine sources={drawnSourceList(scene)} palette={palette} /></View> : card;
}

const shareDrawn = (scene: Scene, palette: Palette) => shareCard({ content: width => (
  <View style={{ width, padding: 16, backgroundColor: palette.paper }}><DrawnCard scene={scene} palette={palette} width={width - 32} sources /></View>
) });

export function DrawnActions({ scene, palette, only }: { scene: Scene; palette: Palette; only: 'open' | 'share' }) {
  const name = drawnName(scene);
  return only === 'open' ? <OpenButton label={`افتح مشهد ${name}`} onPress={() => openDrawn(scene)} />
    : <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${name}`} onPress={() => shareDrawn(scene, palette)} />;
}

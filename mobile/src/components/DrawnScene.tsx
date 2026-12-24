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
import { drawnName, drawnRange, pageAyat, pageKeys, pageNames, type DrawnPage, type DrawnScene as Scene } from '@shared/scenes/drawn';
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
import { useSceneSound } from '@/lib/hooks/useSceneSound';
import { sceneSounds } from '@/lib/settings';
import { shareCard } from '@/lib/shareImage';
import { BACK_EDGE_SLOP } from '@/lib/stackOptions';
import { dark, DRAWN_ART, ForcePalette, light, PAGE_GUTTER, type Palette } from '@/lib/theme';
import { goTo, pushPage } from '@/lib/ways';
import AyahFlow, { AyahWords, QuranWord } from './quran/text/AyahFlow';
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
const ZOOM = 1.2;
const TURN = 14;

export const openDrawn = (scene: Scene) => pushPage({ pathname: '/scene', params: { id: scene.id } });

export function drawnSourceList(scene: Scene) {
  const meanings = scene.pages.flatMap(page => drawnMeanings(scene, page));
  const book = (id: PlacedMeaning['says']['book']) => {
    const held = meanings.filter(each => each.says.book === id);
    return held.filter((each, i) => held.findIndex(other => other.id === each.id) === i);
  };
  return sourcesOf([
    { book: MUSHAF_BOOK, at: `${surahName(scene.surah)} ${drawnRange(scene)}` },
    ...book('gharib').map(each => ({ book: GHARIB_BOOK, author: 'ابن قتيبة', edition: GHARIB_EDITION, at: `ص ${num(each.page)}`, url: gharibPage(each) })),
    ...book('mufradat').map(each => ({ book: MUFRADAT_BOOK, author: 'الراغب الأصفهاني', edition: MUFRADAT_EDITION, at: `ص ${num(each.page)}` })),
  ]);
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

function PageWords({ scene, page, last, onOpen }: { scene: Scene; page: DrawnPage; last: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const keys = pageKeys(scene, page);
  const soft = page.darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft;
  const ground = page.darkInk ? DRAWN_ART.boxOnLight : DRAWN_ART.boxOnDark;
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
      {last ? <Shade fill={ground} style={{ paddingVertical: 4 }}><SourceLine sources={[...books, mushaf]} palette={page.darkInk ? light : dark} /></Shade> : null}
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
  const { width, height: screen } = useWindowDimensions();
  const [height, setHeight] = useState(screen);
  const [page, setPage] = useState(0);
  const [sheet, setSheet] = useState<AyahSheetOpen | null>(null);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const assets = DRAWN_ASSETS[scene.id];
  const shots = LIVE_SHOTS[scene.id];
  const at = useDerivedValue(() => Math.max(0, Math.min(last, scroll.get() / height)));
  const grown = useSharedValue(shots.map(() => 0));
  const wind = useSharedValue(0);
  const held = useSharedValue(false);
  const brush = { grown, wind, held };
  useAnimatedReaction(() => Math.round(at.get()), (now, before) => {
    if (now !== before) scheduleOnRN(setPage, now);
  });
  const name = drawnName(scene);
  const names = pageNames(scene);
  const palette = pages[page].darkInk ? light : dark;
  return (
    <ForcePalette value={palette}>
      <View style={{ flex: 1, backgroundColor: DRAWN_ART.black }} accessibilityLabel={`${name}: ${names[page]}`}>
        <Image source={assets.stills[page]} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" accessible={false} />
        {still ? null : <DrawnArt assets={assets} shots={shots} at={at} page={page} width={width} height={height} brush={brush} />}
        {still ? null : <Sounding scene={scene} page={page} />}
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} showsVerticalScrollIndicator={false} decelerationRate="fast"
          snapToOffsets={pages.map((_, i) => i * height)} snapToEnd={false}
          onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
          {pages.map((each, i) => (
            <Pinned key={names[i]} index={i} last={last} here={i === page} scroll={scroll} height={height}>
              {still ? null : <Touch index={i} length={shots[i].length} width={width} brush={brush} />}
              <View style={{ paddingTop: insets.top + BAR, paddingHorizontal: SIDE }}>
                <PageWords scene={scene} page={each} last={i === last} onOpen={setSheet} />
              </View>
            </Pinned>
          ))}
        </Animated.ScrollView>
        <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <StandardButton kind="back" label="رجوع" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo('/scenes'))} />
          <View style={{ flex: 1 }} />
          <SceneWay links={drawnPageLinks(scene, pages[page])} />
          {still ? null : <SoundButton of="المشهد" />}
          <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${name}`} onPress={() => shareDrawn(scene, palette)} />
        </View>
        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, justifyContent: 'center' }}>
          <StepDots column names={names} at={page} onPick={k => ref.current?.scrollTo({ y: k * height, animated: !still })}
            palette={{ ...palette, highlight: pages[page].darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft }} />
        </View>
        <AyahSheet open={sheet} onClose={() => setSheet(null)} palette={dark} />
      </View>
    </ForcePalette>
  );
}

export function DrawnCard({ scene, palette, width, onPress, sources = false, bleed = false }: { scene: Scene; palette: Palette; width: number; onPress?: () => void;
  sources?: boolean; bleed?: boolean }) {
  const inside = useInsideCard();
  const [caption, setCaption] = useState<number>();
  const height = useSceneHeight(width, caption);
  const name = drawnName(scene);
  const assets = DRAWN_ASSETS[scene.id];
  const key = pageKeys(scene, scene.pages[assets.cover])[0];
  const picture = (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: DRAWN_ART.black }}>
      <Image source={assets.stills[assets.cover]} style={{ width, height }} resizeMode="cover" accessible={false} />
    </View>
  );
  const body = (
    <View style={{ gap: 10 }}>
      {bleed && inside ? picture : <Card palette={palette} pad={0} clip bleed={bleed}>{picture}</Card>}
      <View onLayout={event => setCaption(Math.ceil(event.nativeEvent.layout.height))} style={{ gap: 4, paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>
        <AyahFlow menu={key} color={palette.ink}>{ayahMushafWords(key).map((word, i) => <AyahWords key={i}>{`${word} `}</AyahWords>)}</AyahFlow>
        <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`سورة ${name}`}</Text>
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

import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useReducedMotion, useScrollOffset, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { bookPlace, bookSource, drawnName, ofBook, ofSurah, pageAyat, pageKeys, pageNames, sceneKeys, shownRange, topicOf, type AyatScene, type DrawnPage, type DrawnScene as Scene, type BookPage, type BookScene } from '@shared/scenes/drawn';
import { bookMeanings, bookMeaningSources, scenePassage, toldPassages } from '@shared/scenes/drawn/words';
import { drawnMeanings, drawnTafsir } from '@shared/scenes/drawn/meanings';
import { LIVE_SHOTS } from '@shared/scenes/live';
import { brushed, gust } from '@shared/scenes/live/growth';
import { surahName } from '@shared/quran/surahNames';
import { SADI, sadiPage } from '@shared/quran/tafsirSadi';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import Card, { useInsideCard } from '@/ui/Card';
import IconButton, { StandardButton } from '@/ui/IconButton';
import Preserved, { CopyPassages } from '@/ui/Preserved';
import { CopyRefs } from '@/ui/CardShare';
import { NoCopy } from '@/ui/copySlot';
import CopyAyat from '@/components/quran/text/CopyAyat';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import StepDots from '@/ui/StepDots';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TapRow from '@/ui/TapRow';
import { Text, UI_SCALE } from '@/ui/Text';
import { ayahMushafWords } from '@/lib/mushaf';
import { drawnText } from '@/lib/drawnText';
import { useKeptPage } from '@/lib/hooks/useKeptPage';
import { useSceneSound } from '@/lib/hooks/useSceneSound';
import { sceneSounds } from '@/lib/settings';
import { shareCard } from '@/lib/shareImage';
import { BACK_EDGE_SLOP } from '@/lib/stackOptions';
import { dark, DRAWN_ART, ForcePalette, light, veilTone, type Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from './quran/text/AyahFlow';
import MoveHint, { useHintShown } from './MoveHint';
import { useSwiped } from './scenes/SwipeHint';
import { useMoveHint } from '@/lib/hooks/useMoveHint';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useListening } from '@/lib/listen';
import { gestureDone } from '@/lib/moveHints';
import { lifted, rewound } from '@/ui/gestureMoves';
import { HIDE } from '@/ui/motion';
import AyahSheet, { type AyahSheetOpen } from './AyahSheet';
import { DRAWN_ASSETS } from './scenes/drawn';
import DrawnArt from './scenes/DrawnArt';
import type { Brush } from './scenes/DrawnSkia';
import Pinned from './scenes/Pinned';
import SoundButton from './scenes/SoundButton';
import SceneMeanings, { meaningSources, quietInk, SCENE_ZOOM, SMALLEST } from './scenes/SceneMeanings';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import SceneCover from './scenes/SceneCover';
import { useSceneSize } from './scenes/SceneFrame';
import SceneWay from './scenes/SceneWay';
import { linkedAyat, ListenButton, RestOfAyah, ToolsButton } from './scenes/SceneAyah';
import { useSceneListen } from '@/lib/hooks/useSceneListen';
import SurahWords, { surahSourceList } from './scenes/SurahWords';
import Veil from './scenes/Veil';
import { drawnPageLinks } from '@shared/scenes/links';
import { useSceneHeight } from './scenes/sceneHeight';

const SIDE = 44;
const UNDER = 14;
const BAR = 88;
const BUTTONS = 66;
const TURN = 14;
const WORDS_ROOM = 0.44;
const TAFSIR = 18;
const TAFSIR_LINE = 1.95;
const AFTER_DRAWN = 900;
const PEEK = 28;
const OF_REPORT = 0.76;
const REWIND = 0.5;

const explainedFrom = (scene: AyatScene, page: DrawnPage) => {
  const tafsir = drawnTafsir(scene, page);
  return [...meaningSources(drawnMeanings(scene, page)), ...(tafsir ? [{ ...SADI, at: `ص ${num(tafsir.page)}`, url: sadiPage(tafsir.page) }] : [])];
};

const shared = (scene: Scene) => (ofBook(scene) ? scene : topicOf(scene));

export function drawnSourceList(scene: Scene) {
  if (ofBook(scene)) return [...sourcesOf([bookSource(scene)]).map(source => ({ ...source, fit: [bookPlace(scene)] })), ...sourcesOf(bookMeaningSources(scene))];
  if (ofSurah(scene)) return surahSourceList(scene, scene.pages);
  return sourcesOf([
    { book: MUSHAF_BOOK, at: `${surahName(scene.surah)} ${shownRange(scene)}` },
    ...scene.pages.flatMap(page => explainedFrom(scene, page)),
  ]);
}

const explainsAyat = (page: Scene['pages'][number]) => 'explains' in page && page.explains !== undefined;

function Sources({ sources, darkInk }: { sources: ReturnType<typeof sourcesOf>; darkInk: boolean }) {
  return <SourceLine sources={sources} palette={{ ...(darkInk ? light : dark), muted: quietInk(darkInk) }} />;
}

function AyatWords({ scene, page, last, onOpen }: { scene: AyatScene; page: DrawnPage; last: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const keys = pageKeys(scene, page);
  const [mushaf, ...books] = last ? drawnSourceList(scene) : [];
  const tafsir = drawnTafsir(scene, page);
  const quiet = quietInk(page.darkInk);
  return (
    <View style={{ gap: 22 }}>
      {page.explains === 'meanings' ? null : <AyahFlow menu={keys} color={page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark} center zoom={SCENE_ZOOM} style={{ alignSelf: 'stretch' }}>
        {pageAyat(scene, page).flatMap(({ key, skip, until, ends }) => [
          ...ayahMushafWords(key).slice(skip, until).map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: skip + i }}>{`${word} `}</AyahWords>),
          ...(ends ? [<AyahWords key={key}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>] : []),
        ])}
      </AyahFlow>}
      {tafsir ? <Preserved passage={tafsir.words} quran={quiet} selectable={false} style={{ color: quiet, fontSize: TAFSIR, lineHeight: TAFSIR * TAFSIR_LINE, textAlign: 'right', writingDirection: 'rtl' }} /> : null}
      <SceneMeanings meanings={drawnMeanings(scene, page)} darkInk={page.darkInk} alone={page.explains === 'meanings'} onOpen={onOpen} />
      {last ? <Sources sources={[...books, mushaf]} darkInk={page.darkInk} /> : page.explains === undefined ? null : <Sources sources={sourcesOf(explainedFrom(scene, page))} darkInk={page.darkInk} />}
    </View>
  );
}

function BookMeanings({ scene, page, size }: { scene: BookScene; page: BookPage; size: number }) {
  const ink = page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark, quiet = quietInk(page.darkInk);
  const meanings = bookMeanings(scene, page);
  if (!meanings.length) return null;
  return (
    <View style={{ paddingTop: 10 }}>
      <View style={{ width: 44, height: 1, alignSelf: 'flex-start', marginBottom: 6, backgroundColor: quiet, opacity: 0.6 }} />
      {meanings.map(({ phrase, says }, i) => (
        <Text key={i} style={{ color: quiet, fontSize: size, lineHeight: size * 1.8, textAlign: 'right', writingDirection: 'rtl' }}>
          {'«'}<Preserved passage={phrase} quran={ink} selectable={false} style={{ color: ink }} />{'» '}
          <Preserved passage={says} quran={quiet} selectable={false} />
        </Text>
      ))}
    </View>
  );
}

function BookWords({ scene, page, last, room }: { scene: BookScene; page: BookPage; last: boolean; room: number }) {
  const [size, setSize] = useState(page.isnad ? 22 : 27);
  const ink = page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark, quiet = quietInk(page.darkInk);
  const { isnad, words } = toldPassages(scene, page, drawnText);
  return (
    <View style={{ gap: 14 }}>
      <View onLayout={({ nativeEvent: { layout } }) => { if (layout.height > room) setSize(size * Math.sqrt(room / layout.height) * 0.98); }}>
        <Text style={{ color: ink, fontSize: size, lineHeight: size * 1.8, textAlign: 'right', writingDirection: 'rtl' }}>
          {isnad ? <Preserved passage={isnad} quran={quiet} selectable={false} style={{ color: quiet }} /> : null}
          {isnad && words ? ' ' : null}
          {words ? <Preserved passage={words} quran={ink} selectable={false} /> : null}
        </Text>
        <BookMeanings scene={scene} page={page} size={Math.max(SMALLEST / UI_SCALE, size * OF_REPORT)} />
        {last && !scene.whole ? <Text accessible={false} style={{ color: ink, fontSize: size, textAlign: 'right' }}>…</Text> : null}
      </View>
      {last ? <Sources sources={drawnSourceList(scene)} darkInk={page.darkInk} /> : null}
    </View>
  );
}

function Touch({ index, length, width, brush, onBrush }: { index: number; length: number; width: number; brush: Brush; onBrush: () => void }) {
  const { grown, wind, held } = brush;
  const pan = Gesture.Pan().activeOffsetX([-TURN, TURN]).failOffsetY([-TURN, TURN]).hitSlop(BACK_EDGE_SLOP)
    .onStart(() => { held.set(true); scheduleOnRN(onBrush); })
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

const moveDrawing = () => gestureDone('sceneTouch');

export default function DrawnScene({ scene }: { scene: Scene }) {
  const { pages } = scene;
  const last = pages.length - 1;
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height: screen } = useSceneSize();
  const { fontScale } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [sheet, setSheet] = useState<AyahSheetOpen | null>(null);
  const [drawn, setDrawn] = useState(false);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const { height, onLayout } = useKeptPage(ref, page, screen);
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
  const swiped = useSwiped(scroll);
  const hint = useMoveHint();
  const listening = useListening();
  const hidden = !drawn || !!sheet || !!listening;
  const move = useHintShown(hint, hidden)?.id;
  useOnChange([page, swiped, drawn], () => {
    hint.drop();
    if (swiped) gestureDone('sceneUp');
    if (!drawn) return;
    if (page > 0) { if (!still && shots[page].length) hint.ask('sceneTouch', { wait: shots[page].length * 1000 + AFTER_DRAWN }); }
    else if (last > 0) hint.ask('sceneUp');
  });
  const { beat } = hint;
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: move === 'sceneUp' && !still ? -PEEK * lifted(beat.get()) : withTiming(0, HIDE) }] }));
  useAnimatedReaction(() => beat.get(), now => {
    if (move !== 'sceneTouch') return;
    grown.set(grown.get().map((each, i) => (i === page ? shots[i].length * (1 - REWIND * rewound(now)) : each)));
  });
  const name = drawnName(scene);
  const names = pageNames(scene);
  const dotsTop = insets.top + BUTTONS;
  const palette = pages[page].darkInk ? light : dark;
  const leave = useSceneLeave(drawn);
  const links = drawnPageLinks(scene, page);
  const keys = linkedAyat(links);
  const recited = useSceneListen(keys, page, page < last && !ofSurah(scene) && !explainsAyat(pages[page + 1]) ? linkedAyat(drawnPageLinks(scene, page + 1)) : []);
  const overBars = useTabBarSpace();
  const goTo = (k: number) => ref.current?.scrollTo({ y: k * height, animated: !still });
  return (
    <ForcePalette value={palette}>
      <View style={{ flex: 1, backgroundColor: pages[page].darkInk ? DRAWN_ART.cream : DRAWN_ART.black }} accessibilityLabel={`${name}: ${names[page]}`}>
        <DrawnArt assets={assets} shots={shots} at={at} page={page} width={width} height={height} brush={brush} still={still} onDrawn={() => setDrawn(true)} />
        {still ? null : <Sounding scene={scene} page={page} />}
        <Animated.View style={[{ flex: 1 }, lift]}>
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} showsVerticalScrollIndicator={false} decelerationRate="fast"
          snapToOffsets={pages.map((_, i) => i * height)} snapToEnd={false}
          onLayout={onLayout}>
          {names.map((each, i) => (
            <Pinned key={each} index={i} last={last} here={i === page} scroll={scroll} height={height}>
              {still || !shots[i].length ? null : <Touch index={i} length={shots[i].length} width={width} brush={brush} onBrush={moveDrawing} />}
              <View style={{ paddingTop: insets.top + BAR, paddingHorizontal: SIDE, paddingBottom: UNDER }}>
                <Veil tone={veilTone(pages[i])} palette={palette} />
                {ofBook(scene)
                  ? <BookWords key={`${fontScale}/${height}`} scene={scene} page={scene.pages[i]} last={i === last} room={height * WORDS_ROOM - insets.top - BAR} />
                  : ofSurah(scene) ? <SurahWords key={`${fontScale}/${height}`} scene={scene} page={scene.pages[i]} room={height * scene.wordsEnd - insets.top - BAR} onOpen={setSheet} />
                  : <AyatWords scene={scene} page={scene.pages[i]} last={i === last} onOpen={setSheet} />}
              </View>
            </Pinned>
          ))}
        </Animated.ScrollView>
        </Animated.View>
        <MoveHint hint={hint} hidden={hidden} />
        <View style={{ position: 'absolute', left: 0, top: dotsTop, bottom: insets.bottom, justifyContent: 'center' }}>
          <StepDots column room={height - dotsTop - insets.bottom} names={names} at={page} onPick={goTo}
            palette={{ ...palette, highlight: pages[page].darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft }} />
        </View>
        <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <StandardButton kind="back" label="رجوع" tone="ink" onPress={leave} />
          <View style={{ flex: 1 }} />
          <ListenButton listen={recited} />
          <SceneWay links={links} />
          {still ? null : <SoundButton of="المشهد" />}
          <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${name}`} onPress={() => shareDrawn(scene, palette)} />
          <ToolsButton keys={keys} />
        </View>
        {recited.pointsOn ? (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: overBars + 8, alignItems: 'center' }}><RestOfAyah onPress={() => goTo(page + 1)} /></View>
        ) : null}
        <AyahSheet open={sheet} onClose={() => setSheet(null)} palette={dark} />
      </View>
    </ForcePalette>
  );
}

export function DrawnCard({ scene, palette, width, onPress, sources = false, bleed = false }: { scene: Scene; palette: Palette; width: number; onPress?: () => void;
  sources?: boolean; bleed?: boolean }) {
  const inside = useInsideCard();
  const height = useSceneHeight(width);
  const name = drawnName(scene);
  const assets = DRAWN_ASSETS[scene.id];
  const key = ofBook(scene) ? '' : ofSurah(scene) ? sceneKeys(scene)[0] : pageKeys(scene, scene.pages[assets.coverPage])[0];
  const picture = (
    <SceneCover id={scene.id} width={width} opens={!!onPress} picture={{ image: assets.cover, ground: DRAWN_ART.black }}>
      <View style={{ width, height, overflow: 'hidden', backgroundColor: DRAWN_ART.black }}>
        <Image source={assets.cover} style={{ width, height }} resizeMode="cover" accessible={false} />
      </View>
    </SceneCover>
  );
  const body = (
    <View style={{ gap: 10 }}>
      {bleed && inside ? picture : <Card palette={palette} pad={0} clip bleed={bleed}>{picture}</Card>}
      {!sources ? null : ofBook(scene) ? <Text style={{ color: palette.ink, fontSize: 20, textAlign: 'right' }}>{name}</Text>
        : <AyahFlow menu={key} color={palette.ink}>{ayahMushafWords(key).map((word, i) => <AyahWords key={i}>{`${word} `}</AyahWords>)}</AyahFlow>}
    </View>
  );
  const card = onPress ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${name}`} style={{ flexDirection: 'column' }}>{body}</TapRow> : body;
  return sources ? <View style={{ gap: 6 }}>{card}<SourceLine sources={drawnSourceList(shared(scene))} palette={palette} /></View> : card;
}

const shareDrawn = (scene: Scene, palette: Palette) => shareCard({ palette, content: width => (
  <View style={{ width, padding: 16, backgroundColor: palette.paper }}><NoCopy><DrawnCard scene={scene} palette={palette} width={width - 32} sources /></NoCopy>
    {ofBook(scene) ? <CopyPassages passages={scene.pages.map(page => scenePassage(scene, page, drawnText))} /> : <CopyAyat keys={sceneKeys(topicOf(scene))} />}
    <CopyRefs sources={ofBook(scene) ? [{ line: bookPlace(scene), quotes: [] }] : drawnSourceList(topicOf(scene))} />
  </View>
) });

export function DrawnShare({ scene, palette }: { scene: Scene; palette: Palette }) {
  return <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${drawnName(scene)}`} onPress={() => shareDrawn(scene, palette)} />;
}

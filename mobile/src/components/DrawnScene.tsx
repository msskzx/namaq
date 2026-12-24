import { useState } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useReducedMotion, useScrollOffset, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Send, Volume2, VolumeX } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { GHARIB_BOOK, GHARIB_EDITION, MUFRADAT_BOOK, MUFRADAT_EDITION, gharibPage } from '@shared/quran/gharib';
import { drawnName, drawnRange, pageKeys, pageName, type DrawnPage, type DrawnScene as Scene } from '@shared/scenes/drawn';
import { drawnMeanings, type PlacedMeaning } from '@shared/scenes/drawn/meanings';
import { surahName } from '@shared/quran/surahNames';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import Card, { useInsideCard } from '@/ui/Card';
import IconButton, { StandardButton } from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import Preserved from '@/ui/Preserved';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import StepDots from '@/ui/StepDots';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { ayahMushafWords } from '@/lib/mushaf';
import { sceneSounds } from '@/lib/settings';
import { shareCard } from '@/lib/shareImage';
import { dark, DRAWN_ART, ForcePalette, light, PAGE_GUTTER, type Palette } from '@/lib/theme';
import { goTo, pushPage } from '@/lib/ways';
import AyahFlow, { AyahWords, QuranWord } from './quran/text/AyahFlow';
import AyahSheet, { type AyahSheetOpen } from './AyahSheet';
import { DRAWN_ASSETS } from './scenes/drawn';
import SceneClip from './scenes/SceneClip';
import { useSceneHeight } from './scenes/sceneHeight';

const SIDE = 44;
const BAR = 88;
const ZOOM = 1.2;

export const openDrawn = (scene: Scene) => pushPage({ pathname: '/scene', params: { id: scene.id } });

export function drawnSourceList(scene: Scene) {
  const meanings = scene.pages.flatMap(page => drawnMeanings(scene, page));
  const book = (id: PlacedMeaning['says']['book']) => meanings.filter(each => each.says.book === id);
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
      style={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 10 }}>
      <QuranWord look={{ color: page.darkInk ? DRAWN_ART.onLightSoft : DRAWN_ART.onDarkSoft }}>{meaning.phrase}</QuranWord>
      <Preserved passage={meaning.says} quran={ink} selectable={false} style={{ color: ink, fontSize: 20, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </TapRow>
  );
}

function PageWords({ scene, page, last, onOpen }: { scene: Scene; page: DrawnPage; last: boolean; onOpen: (at: AyahSheetOpen) => void }) {
  const keys = pageKeys(scene, page);
  return (
    <View style={{ gap: 14 }}>
      <AyahFlow menu={keys} color={page.darkInk ? DRAWN_ART.onLight : DRAWN_ART.onDark} center zoom={ZOOM} style={{ alignSelf: 'stretch' }}>
        {keys.flatMap(key => [
          ...ayahMushafWords(key).map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: i }}>{`${word} `}</AyahWords>),
          <AyahWords key={key}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>,
        ])}
      </AyahFlow>
      <View>
        {drawnMeanings(scene, page).map(meaning => (
          <Meaning key={`${meaning.key}/${meaning.word}`} meaning={meaning} page={page} onOpen={() => onOpen({ key: meaning.key, part: 'meaning', word: meaning.word })} />
        ))}
      </View>
      {last ? <SourceLine sources={drawnSourceList(scene)} palette={page.darkInk ? light : dark} /> : null}
    </View>
  );
}

function Pinned({ index, last, here, scroll, height, children }: { index: number; last: number; here: boolean; scroll: SharedValue<number>; height: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const at = Math.max(0, Math.min(scroll.get(), last * height)) / height;
    return { opacity: Math.max(0, 1 - Math.abs(at - index) * 2.5) };
  });
  return (
    <View style={{ height }}>
      <Animated.View style={[{ height }, style]} pointerEvents={here ? 'box-none' : 'none'} aria-hidden={!here}
        accessibilityElementsHidden={!here} importantForAccessibility={here ? 'auto' : 'no-hide-descendants'}>
        {children}
      </Animated.View>
    </View>
  );
}

function SoundButton() {
  const [on, set] = sceneSounds.use();
  return <IconButton name="المؤثرات" Icon={on ? Volume2 : VolumeX} on={on} label={on ? 'أطفئ صوت المشهد' : 'شغّل صوت المشهد'} onPress={() => set(!on)} />;
}

export default function DrawnScene({ scene }: { scene: Scene }) {
  const { pages } = scene;
  const last = pages.length - 1;
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { height: screen } = useWindowDimensions();
  const [height, setHeight] = useState(screen);
  const [page, setPage] = useState(0);
  const [sheet, setSheet] = useState<AyahSheetOpen | null>(null);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const assets = DRAWN_ASSETS[scene.id];
  useAnimatedReaction(() => Math.max(0, Math.min(last, Math.round(scroll.get() / height))), (now, before) => {
    if (now !== before) scheduleOnRN(setPage, now);
  });
  const name = drawnName(scene);
  const palette = pages[page].darkInk ? light : dark;
  return (
    <ForcePalette value={palette}>
      <View style={{ flex: 1, backgroundColor: DRAWN_ART.black }} accessibilityLabel={`${name}: ${pageName(pages[page])}`}>
        <Image source={assets.stills[page]} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" accessible={false} />
        {still ? null : <SceneClip assets={assets} stops={pages} page={page} />}
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} showsVerticalScrollIndicator={false} decelerationRate="fast"
          snapToOffsets={pages.map((_, i) => i * height)} snapToEnd={false}
          onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }}>
          {pages.map((each, i) => (
            <Pinned key={each.from} index={i} last={last} here={i === page} scroll={scroll} height={height}>
              <View style={{ paddingTop: insets.top + BAR, paddingHorizontal: SIDE }}>
                <PageWords scene={scene} page={each} last={i === last} onOpen={setSheet} />
              </View>
            </Pinned>
          ))}
        </Animated.ScrollView>
        <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <StandardButton kind="back" label="رجوع" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo('/scenes'))} />
          <View style={{ flex: 1 }} />
          <SoundButton />
          <IconButton name="شارك" Icon={Send} label={`شارك مشهد ${name}`} onPress={() => shareDrawn(scene, palette)} />
        </View>
        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, justifyContent: 'center' }}>
          <StepDots column names={pages.map(pageName)} at={page} onPick={k => ref.current?.scrollTo({ y: k * height, animated: !still })}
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
  const height = useSceneHeight(width);
  const key = pageKeys(scene, scene.pages[0])[0];
  const name = drawnName(scene);
  const assets = DRAWN_ASSETS[scene.id];
  const picture = (
    <View style={{ width, height, overflow: 'hidden', backgroundColor: DRAWN_ART.black }}>
      <Image source={assets.stills[assets.cover]} style={{ width, height }} resizeMode="cover" accessible={false} />
    </View>
  );
  const body = (
    <View style={{ gap: 10 }}>
      {bleed && inside ? picture : <Card palette={palette} pad={0} clip bleed={bleed}>{picture}</Card>}
      <View style={{ gap: 4, paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>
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

import { useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedReaction, useAnimatedRef, useAnimatedStyle, useDerivedValue, useReducedMotion, useScrollOffset, useSharedValue, withDelay, withSequence, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Pause, Play, Send } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { DARK_SEA_KEY, DARK_SEA_STEPS, DARK_SEA_TEASER, darkSeaSources, darkSeaTitle, darkSeaWords, type SceneSaying, type SceneWord } from '@shared/quran/scenes/darkSea';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import Card, { useInsideCard } from '@/ui/Card';
import Button from '@/ui/Button';
import StepDots from '@/ui/StepDots';
import IconButton, { StandardButton } from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import { ayahMushafWords } from '@/lib/mushaf';
import { readAyah } from '@/lib/openReader';
import { openScene } from '@/lib/ways';
import { CopyWords } from '@/ui/copySlot';
import { CopyPlace } from '@/components/quran/text/CopyAyat';
import { CopyRefs } from '@/ui/CardShare';
import { shareCard } from '@/lib/shareImage';
import { listen, stopListening, useHeardShare, useListening } from '@/lib/listen';
import { dark, DRAWN_ART, ForcePalette, PAGE_GUTTER, SEA_ART, type Palette } from '@/lib/theme';
import { usePageWidth } from '@/ui/column';
import AyahFlow, { AyahWords, type WordLook } from './quran/text/AyahFlow';
import Pinned from './scenes/Pinned';
import { besideAyah, besideStyle, SCENE_ZOOM } from './scenes/SceneMeanings';
import SeaArt from './scenes/SeaArt';
import Veil from './scenes/Veil';
import { ambience, LOOK, NIGHT_STEP } from './scenes/seaShots';
import { useAmbience } from '@/lib/hooks/useAmbience';
import { sceneSounds } from '@/lib/settings';
import SoundButton from './scenes/SoundButton';
import { useSceneLeave } from '@/lib/hooks/useSceneLeave';
import SceneCover from './scenes/SceneCover';
import SwipeHint, { useSwiped } from './scenes/SwipeHint';
import SceneWay from './scenes/SceneWay';
import { DARK_SEA_LINKS } from '@shared/scenes/links';
import SeaCover, { useSceneWords } from './scenes/SeaCover';
import { FEATURE_ICON } from '@/components/featureIcons';
import { useOnChange } from '@/lib/hooks/useOnChange';

const PAGES = DARK_SEA_STEPS;
const LAST = PAGES.length - 1;
const UNDER = 14;
const SIDE = 44;
const LIT = ['sea', 'wave', 'wave2', 'cloud'];
const NIGHT = PAGES.findIndex(page => page.parts);
const END = PAGES.findIndex(page => page.layer === 'end');
const LOOKS = PAGES.map(page => LOOK[page.layer]);
const SHADOW: WordLook = { textShadowColor: SEA_ART.shade, textShadowRadius: 10 };

export const darkSeaName = () => darkSeaTitle(surahName(Number(DARK_SEA_KEY.split(':')[0])));
export const darkSeaSourceList = () => sourcesOf(darkSeaSources());
export const openDarkSea = () => openScene(DARK_SEA_KEY);

const clamp = (v: number) => { 'worklet'; return Math.max(0, Math.min(1, v)); };
const lookAt = (i: number, night: number) => { 'worklet'; return i === NIGHT ? LOOKS[i] + night * NIGHT_STEP : LOOKS[i]; };

const attribution = (saying: SceneSaying) => `${saying.by} · ${saying.source.book} ${saying.source.at}`;
const recitingHere = (listening: ReturnType<typeof useListening>) =>
  listening?.key === DARK_SEA_KEY && listening.range.from === DARK_SEA_KEY && listening.range.to === DARK_SEA_KEY;

function Quote({ saying }: { saying: SceneSaying }) {
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <Text style={{ color: SEA_ART.inkDim, ...besideStyle(besideAyah(usePageWidth() - 2 * SIDE)), ...SHADOW }}>{saying.text}</Text>
      <Text style={{ color: SEA_ART.inkDim, fontSize: 13, textAlign: 'center', ...SHADOW }}>{attribution(saying)}</Text>
    </View>
  );
}

function Part({ text, index, count, night }: { text: string; index: number; count: number; night: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: withTiming(night.get() * count >= index + 0.55 ? 1 : 0, { duration: 900 }) }));
  return (
    <Animated.View style={style}>
      <Text style={{ color: SEA_ART.inkDim, ...besideStyle(besideAyah(usePageWidth() - 2 * SIDE)), ...SHADOW }}>{text}</Text>
    </Animated.View>
  );
}

function SaidAfter({ night, children }: { night: SharedValue<number>; children: string }) {
  const style = useAnimatedStyle(() => ({ opacity: withTiming(night.get() >= 1 ? 1 : 0, { duration: 900 }) }));
  return (
    <Animated.View style={style}>
      <Text style={{ color: SEA_ART.inkDim, fontSize: 13, textAlign: 'center', ...SHADOW }}>{children}</Text>
    </Animated.View>
  );
}

function Words({ words }: { words: SceneWord[] }) {
  return (
    <AyahFlow menu={DARK_SEA_KEY} color={DRAWN_ART.onDark} center zoom={SCENE_ZOOM} style={{ alignSelf: 'stretch' }}>
      {words.map((word, i) => <AyahWords key={i} look={SHADOW}>{`${i ? ' ' : ''}${word.text}`}</AyahWords>)}
    </AyahFlow>
  );
}

function Overview({ words, name, height, filming }: { words: SceneWord[]; name: string; height: number; filming: boolean }) {
  const listening = useListening();
  const playing = recitingHere(listening) && !!listening?.playing;
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: 10 }}>
      <View style={{ alignSelf: 'stretch', paddingTop: height * 0.14, paddingBottom: UNDER, paddingHorizontal: SIDE, gap: 10 }}>
        <Veil tone={SEA_ART.veil} palette={dark} />
        <AyahFlow menu={DARK_SEA_KEY} color={DRAWN_ART.onDark} center zoom={SCENE_ZOOM} style={{ alignSelf: 'stretch' }}>
          {words.map((word, i) => <AyahWords key={i}>{`${i ? ' ' : ''}${word.text}`}</AyahWords>)}
          <AyahWords>{` ${num(Number(DARK_SEA_KEY.split(':')[1]))}`}</AyahWords>
        </AyahFlow>
        <Text style={{ color: SEA_ART.ink, fontSize: 16, textAlign: 'center', ...SHADOW }}>{name}</Text>
      </View>
      {filming ? null : <Button pill label={playing ? 'أوقف' : 'استمع'} Icon={playing ? Pause : Play} accessibilityLabel={playing ? 'أوقف التلاوة' : `استمع إلى ${name}`}
        onPress={() => (playing ? stopListening() : listen(DARK_SEA_KEY, DARK_SEA_KEY))} />}
    </View>
  );
}

function Stop({ index, words, height, night, end }: { index: number; words: SceneWord[]; height: number; night: SharedValue<number>; end: SharedValue<number> }) {
  const step = PAGES[index];
  const fading = useAnimatedStyle(() => ({ opacity: 1 - 0.9 * end.get() }));
  if (step.layer === 'end') return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: SIDE }}>
      <Animated.View style={fading}><Words words={words} /></Animated.View>
    </View>
  );
  if (step.layer === 'meaning') return (
    <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: SIDE, gap: 18 }}>
      {step.sayings.map((saying, i) => <Quote key={i} saying={saying} />)}
      {index === LAST ? <SourceLine sources={darkSeaSourceList()} palette={dark} /> : null}
    </View>
  );
  const open = step.layer === 'sea';
  const veil = LIT.includes(step.layer) ? <Veil tone={SEA_ART.veil} palette={dark} /> : null;
  const ayah = (
    <View style={{ minHeight: height * 0.3, paddingTop: height * 0.15, paddingHorizontal: SIDE, justifyContent: 'center' }}>
      {open ? null : veil}
      <Words words={words} />
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingBottom: UNDER }}>
        {open ? veil : null}
        {ayah}
        <View style={{ height: height * 0.2 }} />
        <View style={{ gap: 14, paddingHorizontal: SIDE }}>
          {step.parts
            ? <View style={{ alignItems: 'center', gap: 2 }}>
                {step.parts.map((part, i, all) => <Part key={i} text={part} index={i} count={all.length} night={night} />)}
                <SaidAfter night={night}>{attribution(step.sayings[0])}</SaidAfter>
              </View>
            : step.sayings.map((saying, i) => <Quote key={i} saying={saying} />)}
        </View>
      </View>
    </View>
  );
}

const SEA_SOUND = require('../../assets/sea-ambience.wav') as number;

function SeaSound({ look }: { look: SharedValue<number> }) {
  const [on] = sceneSounds.use();
  const hushed = !!useListening()?.playing;
  const level = useDerivedValue(() => ambience(look.get()));
  useAmbience(SEA_SOUND, level, { on, hushed, loudest: 0.5 });
  return null;
}

type FilmedSea = typeof globalThis & { seaSoundLevel?: number };

function SeaSoundForFilm({ look }: { look: SharedValue<number> }) {
  const hear = (level: number) => { (globalThis as FilmedSea).seaSoundLevel = level; };
  useAnimatedReaction(() => ambience(look.get()), level => scheduleOnRN(hear, level));
  return null;
}

function FollowRecitation({ overview }: { overview: SharedValue<number> }) {
  const reciting = recitingHere(useListening());
  const heard = useHeardShare();
  useOnChange([reciting, heard], () => overview.set(withTiming(reciting ? heard : 0, { duration: reciting ? 400 : 1500 })));
  return null;
}

export default function DarkSea() {
  const palette = dark;
  const { full, film } = useLocalSearchParams<{ full?: string; film?: string }>();
  const filming = film === '1';
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width, height: screen } = useWindowDimensions();
  const [height, setHeight] = useState(screen);
  const ref = useAnimatedRef<Animated.ScrollView>();
  const scroll = useScrollOffset(ref);
  const night = useSharedValue(0);
  const end = useSharedValue(0);
  const overview = useSharedValue(0);
  const [page, setPage] = useState(0);
  const words = useMemo(() => darkSeaWords(ayahMushafWords), []);
  const pos = useDerivedValue(() => Math.max(0, Math.min(LAST, scroll.get() / height)));
  const look = useDerivedValue(() => {
    const p = pos.get(), i = Math.min(LAST - 1, Math.floor(p)), f = clamp(p - i), n = night.get();
    return lookAt(i, n) + (lookAt(i + 1, n) - lookAt(i, n)) * f;
  });
  useAnimatedReaction(() => Math.round(pos.get()), (now, before) => {
    if (now === before) return;
    scheduleOnRN(setPage, now);
    if (now < NIGHT) night.set(0);
    else if (now > NIGHT || reduced) night.set(1);
    else if (night.get() < 1) {
      const step = (k: number) => withTiming(k / 4, { duration: 900 });
      night.set(withSequence(withTiming(0, { duration: 0 }), withDelay(500, step(1)), withDelay(700, step(2)), withDelay(700, step(3)), withDelay(700, step(4))));
    }
    if (now < END) end.set(0);
    else if (now === END && before !== null) end.set(reduced ? 1 : withSequence(withTiming(0, { duration: 0 }), withDelay(2400, withTiming(1, { duration: 2600 }))));
    else if (now > END) end.set(1);
  });

  const name = darkSeaName();
  const jump = (k: number) => ref.current?.scrollTo({ y: k * height, animated: !reduced });
  const leave = useSceneLeave();
  const swiped = useSwiped(scroll);
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: SEA_ART.black }} accessibilityLabel={`${name}: ${PAGES[page].name}`}>
        <SeaArt look={look} recited={overview} width={width} height={height} full={full === '1' || (filming && full !== '0')} />
        <FollowRecitation overview={overview} />
        {filming ? <SeaSoundForFilm look={look} /> : <SeaSound look={look} />}
        <Animated.ScrollView ref={ref} style={{ flex: 1 }} onLayout={event => { const next = event.nativeEvent.layout.height; if (next > 0 && Math.round(next) !== Math.round(height)) setHeight(next); }} showsVerticalScrollIndicator={false} decelerationRate="fast"
          snapToOffsets={PAGES.map((_, i) => i * height)} snapToEnd={false}>
          {PAGES.map((step, i) => {
            const own = step.phrase ? words.filter(word => word.step === i) : [];
            return (
              <Pinned key={i} index={i} last={LAST} here={i === page} scroll={scroll} height={height}>
                {i === 0 ? <Overview words={words} name={name} height={height} filming={filming} /> : <Stop index={i} words={own} height={height} night={night} end={end} />}
              </Pinned>
            );
          })}
        </Animated.ScrollView>
        {filming ? null : <>
          <SwipeHint swiped={swiped} />
          <View style={{ position: 'absolute', top: insets.top + 6, right: 12, left: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <StandardButton kind="back" label="رجوع" tone="ink" onPress={leave} />
            <View style={{ flex: 1 }} />
            <SceneWay links={DARK_SEA_LINKS} />
            <SoundButton of="الريح والموج" />
            <IconButton name="شارك" Icon={Send} label={`شارك ${name}`} onPress={() => shareDarkSea(palette)} />
          </View>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, justifyContent: 'center' }}>
            <StepDots column names={PAGES.map(each => each.name)} at={page} onPick={jump} palette={{ ...palette, highlight: SEA_ART.gold, muted: SEA_ART.muted, rule: SEA_ART.dotRule }} />
          </View>
        </>}
      </View>
    </ForcePalette>
  );
}

export function DarkSeaCard({ palette, onPress, bleed = false }: { palette: Palette; onPress?: () => void; bleed?: boolean }) {
  const inside = useInsideCard();
  const title = useSceneWords('sea');
  const cover = <SeaCover place={darkSeaName()} watch={!!onPress} />;
  const shown = <SceneCover id={DARK_SEA_KEY} opens={!!onPress} picture={{ drawing: cover, ground: SEA_ART.black }}>{cover}</SceneCover>;
  const body = (
    <View style={{ gap: 10 }}>
      {bleed && inside ? shown : <Card palette={palette} pad={0} clip bleed={bleed}>{shown}</Card>}
      <View style={{ gap: 4, paddingHorizontal: bleed && inside ? PAGE_GUTTER : 0 }}>
        <CopyPlace keys={[DARK_SEA_KEY]} />
        <AyahFlow menu={DARK_SEA_KEY} color={palette.ink}>{title.map((word, i) => <AyahWords key={i}>{`${i ? ' ' : ''}${word}`}</AyahWords>)}</AyahFlow>
        <Text style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }}>«{DARK_SEA_TEASER.text}»</Text>
        <CopyWords>{DARK_SEA_TEASER.text}</CopyWords>
      </View>
    </View>
  );
  return onPress
    ? <TapRow onPress={onPress} role="link" label={`افتح مشهد ${darkSeaName()}`} style={{ flexDirection: 'column' }}>{body}</TapRow>
    : body;
}

const shareDarkSea = (palette: Palette) => shareCard({ palette, content: width => (
  <View style={{ width, padding: 16, backgroundColor: palette.paper }}><DarkSeaCard palette={palette} /><CopyRefs sources={darkSeaSourceList()} /></View>
) });

export function DarkSeaActions({ palette, only, feed = false }: { palette: Palette; only?: 'open' | 'share';
  feed?: boolean }) {
  const name = darkSeaName();
  return <>
    {only !== 'share' && (feed ? <OpenButton label={`افتح مشهد ${name}`} onPress={openDarkSea} />
      : <IconButton name="المصحف" Icon={FEATURE_ICON.mushaf} label={`افتح ${name} في المصحف`} onPress={() => readAyah(DARK_SEA_KEY)} />)}
    {only !== 'open' && <IconButton name="شارك" Icon={Send} label={`شارك ${name}`} onPress={() => shareDarkSea(palette)} />}
  </>;
}

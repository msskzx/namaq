import SwipeHint from '@/components/scenes/SwipeHint';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pageName, type Prophet } from '@shared/quran/prophets';
import type { QuizSource } from '@shared/quiz/sources';
import { storyMeanings } from '@shared/quran/prophets/meanings';
import { chapterAt, sceneName, type ToldScene, type ToldStory } from '@shared/quran/prophets/told';
import { Text } from '@/ui/Text';
import { COLUMN } from '@/ui/column';
import Button from '@/ui/Button';
import { StandardButton } from '@/ui/IconButton';
import Pager from '@/ui/Pager';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import StepDots from '@/ui/StepDots';
import { dark, DRAWN_ART, ForcePalette } from '@/lib/theme';
import { ayahMushafWords } from '@/lib/mushaf';
import { prophetWay, goTo } from '@/lib/ways';
import AyahSheet, { type AyahSheetOpen } from '../AyahSheet';
import SceneMeanings, { meaningSources, quietInk, SCENE_ZOOM } from '../scenes/SceneMeanings';
import { useSceneSize } from '../scenes/SceneFrame';
import Veil from '../scenes/Veil';
import PictureBand from './PictureBand';
import { filmPicture } from './pictures';
import { sceneTitle } from '@/lib/prophets';
import { Explained, explainName, explainSources, placeName, SceneAyat, SceneSheet } from './SceneText';

const HEAD = 56;
const SIDE = 44;
const FOOT = 100;
const BARE_FOOT = 24;
const FAINT = 0.4;
const DOTS = { ...dark, highlight: DRAWN_ART.onDarkSoft };

const hasMore = (scene: ToldScene) => (scene.explain.length > 0 && !scene.beside) || scene.others.length > 0;
const meaningsOf = (scene: ToldScene) => storyMeanings(scene.ayat, ayahMushafWords);

function ScenePage({ film: { picture, faint }, scene, books, room, onWord }: { film: ReturnType<typeof filmPicture>; scene: ToldScene; books: QuizSource[]; room: number; onWord: (at: AyahSheetOpen) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useSceneSize();
  const [words, setWords] = useState(0);
  const head = insets.top + HEAD;
  const foot = insets.bottom + (hasMore(scene) ? FOOT : BARE_FOOT);
  return (
    <View style={{ flex: 1, backgroundColor: picture.tone }}>
      <View style={[StyleSheet.absoluteFill, { opacity: faint ? FAINT : 1 }]}><PictureBand picture={picture} shape={width / height} low /></View>
      <View style={{ height: head, overflow: 'hidden' }}><Veil tone={picture.tone} palette={dark} /></View>
      <ScrollView nestedScrollEnabled bounces={false} scrollEnabled={head + words + foot > room} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: foot }}>
        <View onLayout={event => setWords(event.nativeEvent.layout.height)} style={{ paddingTop: 24, paddingBottom: 14 }}>
          <Veil tone={picture.tone} palette={dark} />
          <View style={{ width: '100%', maxWidth: COLUMN, alignSelf: 'center', paddingHorizontal: SIDE, gap: 14 }}>
            <SceneAyat ayat={scene.ayat} color={DRAWN_ART.onDark} center zoom={SCENE_ZOOM} />
            <Text style={{ color: DRAWN_ART.onDarkQuiet, fontSize: 16, textAlign: 'center' }}>{placeName(scene.ayat)}</Text>
            {scene.beside ? (
              <>
                <Explained scene={scene} palette={{ ...dark, quote: DRAWN_ART.onDark }} />
                <SourceLine sources={explainSources(scene)} palette={{ ...dark, muted: quietInk(false) }} />
              </>
            ) : null}
            <SceneMeanings meanings={meaningsOf(scene)} darkInk={false} onOpen={onWord} />
            <SourceLine sources={sourcesOf(books)} palette={{ ...dark, muted: quietInk(false) }} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export default function ProphetScenes({ prophet, story, start }: { prophet: Prophet; story: ToldStory; start: number }) {
  const { scenes } = story;
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(Math.max(0, Math.min(scenes.length - 1, start)));
  const [first] = useState(at);
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState<AyahSheetOpen | null>(null);
  const { height } = useSceneSize();
  const top = insets.top + HEAD;
  const bottom = insets.bottom + FOOT;
  const { slug } = prophet;
  const { from, to } = chapterAt(story, at);
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: DRAWN_ART.black }}>
        <Pager vertical data={scenes} index={at} onIndex={setAt} keyOf={sceneName} renderPage={(scene, { height }) => <ScenePage film={filmPicture(slug, scenes, scenes.indexOf(scene))} scene={scene} books={scene === scenes.at(-1) ? meaningSources(scenes.flatMap(meaningsOf)) : []} room={height} onWord={setWord} />} />
        <SwipeHint swiped={at !== first} hidden={open || !!word || first === scenes.length - 1} />
        <View style={{ position: 'absolute', top: insets.top + 4, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <StandardButton kind="close" label="إغلاق" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo(prophetWay(slug)))} />
          <Text style={{ color: DRAWN_ART.onDark, fontSize: 16 }}>{pageName(prophet)}</Text>
        </View>
        {to - from > 1 ? (
          <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, top, bottom, justifyContent: 'center' }}>
            <StepDots column backed room={height - top - bottom} names={scenes.slice(from, to).map(sceneTitle)} at={at - from} onPick={step => setAt(from + step)} palette={DOTS} />
          </View>
        ) : null}
        {hasMore(scenes[at]) ? (
          <View style={{ position: 'absolute', bottom: insets.bottom + 24, alignSelf: 'center' }}>
            <Button variant="primary" big label={explainName(scenes[at])} onPress={() => setOpen(true)} />
          </View>
        ) : null}
        <SceneSheet scene={scenes[at]} open={open} onClose={() => setOpen(false)} palette={dark} />
        <AyahSheet open={word} onClose={() => setWord(null)} palette={dark} />
      </View>
    </ForcePalette>
  );
}

import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { num } from '@shared/quran/arabicNumber';
import { prophetName, type Prophet } from '@shared/quran/prophets';
import type { QuizSource } from '@shared/quiz/sources';
import { storyMeanings } from '@shared/quran/prophets/meanings';
import type { ToldScene, ToldStory } from '@shared/quran/prophets/told';
import { Text } from '@/ui/Text';
import { COLUMN } from '@/ui/column';
import Button from '@/ui/Button';
import { StandardButton } from '@/ui/IconButton';
import Pager from '@/ui/Pager';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import StepBar from '@/ui/StepBar';
import { dark, DRAWN_ART, ForcePalette } from '@/lib/theme';
import { ayahMushafWords } from '@/lib/mushaf';
import { prophetWay, goTo } from '@/lib/ways';
import AyahSheet, { type AyahSheetOpen } from '../AyahSheet';
import SceneMeanings, { meaningSources, quietInk, SCENE_ZOOM } from '../scenes/SceneMeanings';
import Veil from '../scenes/Veil';
import PictureBand from './PictureBand';
import { sceneName, scenePicture } from './pictures';
import { explainName, placeName, SceneAyat, SceneSheet, sceneTitle } from './SceneText';

const HEAD = 84;

const meaningsOf = (scene: ToldScene) => storyMeanings(scene.ayat, ayahMushafWords);

function ScenePage({ slug, scene, books, onWord }: { slug: string; scene: ToldScene; books: QuizSource[]; onWord: (at: AyahSheetOpen) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const picture = scenePicture(slug, scene);
  return (
    <View style={{ flex: 1 }}>
      <View style={StyleSheet.absoluteFill}><PictureBand picture={picture} shape={width / height} low /></View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        <View style={{ paddingTop: insets.top + HEAD + 24, paddingBottom: 14 }}>
          <Veil tone={picture.tone} palette={dark} />
          <View style={{ width: '100%', maxWidth: COLUMN, alignSelf: 'center', paddingHorizontal: 28, gap: 14 }}>
            <SceneAyat ayat={scene.ayat} color={DRAWN_ART.onDark} center zoom={SCENE_ZOOM} />
            <Text style={{ color: DRAWN_ART.onDarkQuiet, fontSize: 16, textAlign: 'center' }}>{placeName(scene.ayat)}</Text>
            <SceneMeanings meanings={meaningsOf(scene)} darkInk={false} onOpen={onWord} />
            <SourceLine sources={sourcesOf(books)} palette={{ ...dark, muted: quietInk(false) }} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export default function ProphetScenes({ prophet, story: { scenes }, start }: { prophet: Prophet; story: ToldStory; start: number }) {
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(Math.max(0, Math.min(scenes.length - 1, start)));
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState<AyahSheetOpen | null>(null);
  const { slug } = prophet;
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: DRAWN_ART.black }}>
        <Pager data={scenes} index={at} onIndex={setAt} keyOf={sceneName} renderPage={scene => <ScenePage slug={slug} scene={scene} books={scene === scenes.at(-1) ? meaningSources(scenes.flatMap(meaningsOf)) : []} onWord={setWord} />} />
        <View style={{ position: 'absolute', top: insets.top + 4, left: 16, right: 16 }}>
          <StepBar count={scenes.length} at={at} done={i => i <= at} onStep={setAt} label={i => `المشهد ${num(i + 1)}: ${sceneTitle(scenes[i])}`} palette={dark} tone={DRAWN_ART.onDark} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <StandardButton kind="close" label="إغلاق" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo(prophetWay(slug)))} />
            <Text style={{ color: DRAWN_ART.onDark, fontSize: 16 }}>{prophetName(prophet)}</Text>
          </View>
        </View>
        {scenes[at].explain.length || scenes[at].others.length ? (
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

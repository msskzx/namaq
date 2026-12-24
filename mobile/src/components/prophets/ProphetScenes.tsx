import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pageName, type Prophet } from '@shared/quran/prophets';
import { chapterAt, sceneName, type ToldScene, type ToldStory } from '@shared/quran/prophets/told';
import { Text } from '@/ui/Text';
import { COLUMN } from '@/ui/column';
import Button from '@/ui/Button';
import { FadeEdge } from '@/ui/FadeCut';
import { StandardButton } from '@/ui/IconButton';
import Pager from '@/ui/Pager';
import StepDots from '@/ui/StepDots';
import { dark, DRAWN_ART, ForcePalette } from '@/lib/theme';
import { prophetWay, goTo } from '@/lib/ways';
import PictureBand from './PictureBand';
import { scenePicture } from './pictures';
import { explainName, placeName, SceneAyat, SceneSheet, sceneTitle } from './SceneText';

const HEAD = 56;
const SIDE = 44;
const FADE = 180;
const FOOT = 100;
const DARKER = 0.6;
const ZOOM = 1.2;
const DOTS = { ...dark, highlight: DRAWN_ART.onDarkSoft };

function ScenePage({ slug, scene, room }: { slug: string; scene: ToldScene; room: number }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [words, setWords] = useState(0);
  const foot = insets.bottom + FOOT;
  return (
    <View style={{ flex: 1 }}>
      <View style={StyleSheet.absoluteFill}><PictureBand picture={scenePicture(slug, scene)} shape={width / height} low /></View>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: DARKER }]}>
        <View style={{ height: words, backgroundColor: DRAWN_ART.black }} />
        <View style={{ height: FADE }}><FadeEdge height={FADE} palette={dark} side="top" tone={DRAWN_ART.black} /></View>
      </View>
      <ScrollView nestedScrollEnabled bounces={false} scrollEnabled={words + foot > room} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: foot }}>
        <View onLayout={event => setWords(event.nativeEvent.layout.height)} style={{ width: '100%', maxWidth: COLUMN, alignSelf: 'center', paddingTop: insets.top + HEAD + 24, paddingHorizontal: SIDE, gap: 8 }}>
          <SceneAyat ayat={scene.ayat} color={DRAWN_ART.onDark} center zoom={ZOOM} />
          <Text style={{ color: DRAWN_ART.onDarkSoft, fontSize: 16, textAlign: 'center' }}>{placeName(scene.ayat)}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

export default function ProphetScenes({ prophet, story, start }: { prophet: Prophet; story: ToldStory; start: number }) {
  const { scenes } = story;
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(Math.max(0, Math.min(scenes.length - 1, start)));
  const [open, setOpen] = useState(false);
  const { height } = useWindowDimensions();
  const top = insets.top + HEAD;
  const bottom = insets.bottom + FOOT;
  const { slug } = prophet;
  const { from, to } = chapterAt(story, at);
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: DRAWN_ART.black }}>
        <Pager vertical data={scenes} index={at} onIndex={setAt} keyOf={sceneName} renderPage={(scene, { height }) => <ScenePage slug={slug} scene={scene} room={height} />} />
        <View style={{ position: 'absolute', top: insets.top + 4, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <StandardButton kind="close" label="إغلاق" tone="ink" onPress={() => (router.canGoBack() ? router.back() : goTo(prophetWay(slug)))} />
          <Text style={{ color: DRAWN_ART.onDark, fontSize: 16 }}>{pageName(prophet)}</Text>
        </View>
        <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, top, bottom, justifyContent: 'center' }}>
          <StepDots column backed room={height - top - bottom} names={scenes.slice(from, to).map(sceneTitle)} at={at - from} onPick={step => setAt(from + step)} palette={DOTS} />
        </View>
        {scenes[at].explain.length || scenes[at].others.length ? (
          <View style={{ position: 'absolute', bottom: insets.bottom + 24, alignSelf: 'center' }}>
            <Button variant="primary" big label={explainName(scenes[at])} onPress={() => setOpen(true)} />
          </View>
        ) : null}
        <SceneSheet scene={scenes[at]} open={open} onClose={() => setOpen(false)} palette={dark} />
      </View>
    </ForcePalette>
  );
}

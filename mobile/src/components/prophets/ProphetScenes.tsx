import { useState } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { num } from '@shared/quran/arabicNumber';
import { prophetName, type Prophet } from '@shared/quran/prophets';
import type { ToldStory } from '@shared/quran/prophets/told';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import { FadeEdge } from '@/ui/FadeCut';
import { StandardButton } from '@/ui/IconButton';
import Pager from '@/ui/Pager';
import StepBar from '@/ui/StepBar';
import { dark, DRAWN_ART, ForcePalette } from '@/lib/theme';
import { prophetWay, goTo } from '@/lib/ways';
import { sceneName, scenePicture } from './pictures';
import { explainName, placeName, SceneAyat, SceneSheet, sceneTitle } from './SceneText';

const HEAD = 84;
const SHADE = 420;
const DARKER = 0.6;
const ZOOM = 1.2;

export default function ProphetScenes({ prophet, story: { scenes }, start }: { prophet: Prophet; story: ToldStory; start: number }) {
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(Math.max(0, Math.min(scenes.length - 1, start)));
  const [open, setOpen] = useState(false);
  const { slug } = prophet;
  return (
    <ForcePalette value={dark}>
      <View style={{ flex: 1, backgroundColor: DRAWN_ART.black }}>
        <Pager data={scenes} index={at} onIndex={setAt} keyOf={sceneName} renderPage={scene => (
          <View style={{ flex: 1 }}>
            <Image source={scenePicture(slug, scene).file} resizeMode="cover" fadeDuration={0} accessible={false} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} />
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: DARKER }]}><FadeEdge height={SHADE} palette={dark} side="top" tone={DRAWN_ART.black} /></View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top + HEAD + 24, paddingBottom: insets.bottom + 100, paddingHorizontal: 28, gap: 8 }}>
              <SceneAyat ayat={scene.ayat} color={DRAWN_ART.onDark} center zoom={ZOOM} />
              <Text style={{ color: DRAWN_ART.onDarkSoft, fontSize: 16, textAlign: 'center' }}>{placeName(scene.ayat)}</Text>
            </ScrollView>
          </View>
        )} />
        <View style={{ position: 'absolute', top: insets.top + 4, left: 16, right: 16 }}>
          <StepBar count={scenes.length} done={i => i <= at} onStep={setAt} label={i => `المشهد ${num(i + 1)}: ${sceneTitle(scenes[i])}`} palette={dark} tone={DRAWN_ART.onDark} />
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
      </View>
    </ForcePalette>
  );
}

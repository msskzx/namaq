import { View } from 'react-native';
import type { ToldStory } from '@shared/quran/prophets/told';
import { FadeEdge } from '@/ui/FadeCut';
import RowScroll from '@/ui/RowScroll';
import { Tap } from '@/ui/Tap';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { dark, DRAWN_ART } from '@/lib/theme';
import { openProphetScene } from '@/lib/ways';
import PictureBand from './PictureBand';
import { sceneName, scenePicture } from './pictures';
import { sceneTitle } from './SceneText';

const WIDTH = 160;
const SHAPE = 9 / 16;
const SHADE = 150;
const DARKER = 0.6;

export default function SceneCards({ slug, scenes }: { slug: string; scenes: ToldStory['scenes'] }) {
  return (
    <RowScroll gap={10}>
      {scenes.map((scene, at) => (scene.drawn ? (
        <Tap key={sceneName(scene)} onPress={() => openProphetScene(slug, at)} accessibilityRole="link" accessibilityHint="يفتح المشهد" style={{ width: WIDTH, borderRadius: 14, overflow: 'hidden' }}>
          <PictureBand picture={scenePicture(slug, scene)} shape={SHAPE} width={WIDTH} />
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SHADE, opacity: DARKER }}><FadeEdge height={SHADE} palette={dark} side="top" tone={DRAWN_ART.black} /></View>
          <View style={{ position: 'absolute', top: 12, left: 10, right: 10 }}>
            <QuranWord look={{ color: DRAWN_ART.onDark }} place={{ textAlign: 'center' }}>{sceneTitle(scene)}</QuranWord>
          </View>
        </Tap>
      ) : null))}
    </RowScroll>
  );
}

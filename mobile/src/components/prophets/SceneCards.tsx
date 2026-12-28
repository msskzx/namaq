import { sceneName, type ToldScene } from '@shared/quran/prophets/told';
import RowScroll from '@/ui/RowScroll';
import TallPictureCard, { TALL_SHAPE } from '@/ui/TallPictureCard';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { DRAWN_ART } from '@/lib/theme';
import { openProphetScene } from '@/lib/ways';
import { sceneTitle } from '@/lib/prophets';
import PictureBand from './PictureBand';
import { scenePicture } from './pictures';

export default function SceneCards({ slug, scenes }: { slug: string; scenes: ToldScene[] }) {
  return (
    <RowScroll gap={10}>
      {scenes.map((scene, at) => (scene.drawn ? (
        <TallPictureCard key={sceneName(scene)} hint="يفتح المشهد" onPress={() => openProphetScene(slug, at)} picture={<PictureBand picture={scenePicture(slug, scene)} shape={TALL_SHAPE} />}>
          <QuranWord look={{ color: DRAWN_ART.onDark }} place={{ textAlign: 'center' }}>{sceneTitle(scene)}</QuranWord>
        </TallPictureCard>
      ) : null))}
    </RowScroll>
  );
}

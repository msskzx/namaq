import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import { gameOf, type GameId } from '@shared/play/games';
import PictureName from '@/components/scenes/PictureName';
import SceneCover from '@/components/scenes/SceneCover';
import { useSceneHeight } from '@/components/scenes/sceneHeight';
import { PLAY_ART, type Palette } from '@/lib/theme';
import { gameCover, openGame } from '@/lib/ways';
import PictureBand from '@/components/prophets/PictureBand';
import Card from '@/ui/Card';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import { DRAWN, GAME_COVER } from './pictures';

const placeOf = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  return `${surahName(surah)} ${num(ayah)}`;
};

export default function GameCard({ id, palette, width }: { id: GameId; palette: Palette; width: number }) {
  const { name, ayat } = gameOf(id)!;
  const shape = width / useSceneHeight(width);
  return (
    <View style={{ gap: 6 }}>
      <PictureName name={name}><TapRow onPress={() => openGame(id)} role="link" label={`افتح لعبة ${name}`} style={{ flexDirection: 'column' }}>
        <Card palette={palette} pad={0} clip bleed>
          <SceneCover id={gameCover(id)} width={width} opens picture={{ image: GAME_COVER[id], ground: PLAY_ART.ground }}>
            <PictureBand picture={{ file: GAME_COVER[id], focus: DRAWN.middle / DRAWN.height }} shape={shape} />
          </SceneCover>
        </Card>
      </TapRow></PictureName>
      <SourceLine sources={sourcesOf(ayat.map(key => ({ book: MUSHAF_BOOK, at: placeOf(key) })))} palette={palette} />
    </View>
  );
}

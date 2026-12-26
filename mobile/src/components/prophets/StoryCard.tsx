import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { pageName } from '@shared/quran/prophets';
import { toldPage } from '@shared/quran/prophets/told';
import { surahName } from '@shared/quran/surahNames';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import { useSceneHeight } from '@/components/scenes/sceneHeight';
import { ayahMushafWords } from '@/lib/mushaf';
import type { Palette } from '@/lib/theme';
import { openProphetScene } from '@/lib/ways';
import Card from '@/ui/Card';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import PictureBand from './PictureBand';
import { coverPicture, coverScene } from './pictures';

const AYAH_LINES = 2;

export default function StoryCard({ slug, palette, width }: { slug: string; palette: Palette; width: number }) {
  const height = useSceneHeight(width, AYAH_LINES);
  const told = toldPage(slug);
  if (!told) return null;
  const name = pageName(told.prophet);
  const [surah, ayah] = coverScene(slug, told.story.scenes).ayat;
  const key = `${surah}:${ayah}`;
  return (
    <View style={{ gap: 6 }}>
      <TapRow onPress={() => openProphetScene(slug, 0)} role="link" label={`شاهد قصة ${name}`} style={{ flexDirection: 'column' }}>
        <View style={{ gap: 10 }}>
          <Card palette={palette} pad={0} clip bleed><PictureBand picture={coverPicture(slug)} shape={width / height} /></Card>
          <Text style={{ color: palette.ink, fontSize: 20, textAlign: 'right' }}>{name}</Text>
          <AyahFlow menu={key} color={palette.ink} lines={AYAH_LINES} fades ground={palette.paper}>{ayahMushafWords(key).map((word, i) => <AyahWords key={i}>{`${word} `}</AyahWords>)}</AyahFlow>
        </View>
      </TapRow>
      <SourceLine sources={sourcesOf([{ book: MUSHAF_BOOK, at: `${surahName(surah)} ${num(ayah)}` }])} palette={palette} />
    </View>
  );
}

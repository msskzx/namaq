import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { pageName } from '@shared/quran/prophets';
import { toldPage } from '@shared/quran/prophets/told';
import { surahName } from '@shared/quran/surahNames';
import { storyItem } from '@shared/feedItems';
import { MUSHAF_BOOK } from '@shared/quiz/sources';
import { FEATURE_ICON } from '@/components/featureIcons';
import CoverName from '@/ui/CoverName';
import { storyCover } from '@/lib/coverWords';
import { useSceneHeight } from '@/components/scenes/sceneHeight';
import type { Palette } from '@/lib/theme';
import { storyName } from '@/lib/prophets';
import { openProphetScene } from '@/lib/ways';
import Card from '@/ui/Card';
import CardShare from '@/ui/CardShare';
import PostHead from '@/ui/PostHead';
import SaveButton from '@/ui/SaveButton';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import PictureBand from './PictureBand';
import { coverPicture, coverScene } from './pictures';

export function StoryCover({ slug, width, underHead }: { slug: string; width: number; underHead?: boolean }) {
  const picture = coverPicture(slug);
  const height = useSceneHeight(width);
  const { prophet } = toldPage(slug)!;
  return <CoverName words={storyCover(prophet)} title={storyName(prophet)} look={picture} width={width} height={height} underHead={underHead}><PictureBand picture={picture} shape={width / height} /></CoverName>;
}

export default function StoryCard({ slug, palette, width }: { slug: string; palette: Palette; width: number }) {
  const told = toldPage(slug);
  if (!told) return null;
  const name = pageName(told.prophet);
  const story = storyName(told.prophet);
  const [surah, ayah] = coverScene(slug, told.story.scenes).ayat;
  const sources = sourcesOf([{ book: MUSHAF_BOOK, at: `${surahName(surah)} ${num(ayah)}` }]);
  const picture = <StoryCover slug={slug} width={width} />;
  return (
    <View style={{ gap: 6 }}>
      <TapRow onPress={() => openProphetScene(slug, 0)} role="link" label={`شاهد ${story}`} style={{ flexDirection: 'column' }}>
        <Card palette={palette} pad={0} clip bleed>{picture}</Card>
      </TapRow>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <SaveButton saves={{ kind: 'prophets', item: storyItem(slug, 0), text: `من قصص الأنبياء · ${name}` }} />
        <CardShare label={`شارك ${story}`} head={<PostHead Icon={FEATURE_ICON.prophets} title="من قصص الأنبياء" sub={name} palette={palette} />} sources={sources} palette={palette}>
          {inner => <StoryCover slug={slug} width={inner} />}
        </CardShare>
      </View>
      <SourceLine sources={sources} palette={palette} />
    </View>
  );
}

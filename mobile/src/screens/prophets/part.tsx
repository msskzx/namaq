import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { stepKey } from '@/ui/Steps';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { toldPage } from '@shared/quran/prophets/told';
import { usePalette } from '@/lib/theme';
import { back } from '@/lib/ways';
import { gestureDone } from '@/lib/moveHints';
import { useMoveHint } from '@/lib/hooks/useMoveHint';
import MoveHint from '@/components/MoveHint';
import { storyPart, storyPartHead, StoryHadiths } from '@/components/prophets/ProphetPage';
import SurahParts from '@/components/prophets/SurahParts';

type Told = NonNullable<ReturnType<typeof toldPage>>;

function SurahsPage({ prophet, story }: Told) {
  const bottom = useTabBarSpace();
  const head = storyPartHead(prophet, 'surahs');
  const { palette, onScroll, atHead } = usePicturePage(head.art);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        <PageHead art={head.art} title={head.title} line={head.line} sub={head.sub} palette={palette} />
        <SurahParts slug={prophet.slug} story={story} palette={palette} />
      </ScrollView>
    </PicturePage>
  );
}

function HadithsPage({ prophet, story }: Told) {
  const [step, setStep] = useState(0);
  const head = storyPartHead(prophet, 'hadith');
  const { palette, pages, atHead } = usePicturePage(head.art, stepKey(step));
  const hint = useMoveHint();
  const stepped = (to: number, turned: boolean) => {
    if (turned) gestureDone('babDown');
    setStep(to);
  };
  return (
    <PicturePage palette={palette} atHead={atHead && step === 0}>
      <TopBar back={back} />
      <StoryHadiths story={story} pages={pages} onStep={stepped} onEnd={last => { if (!last) hint.ask('babDown'); }} palette={palette}
        head={<PageHead art={head.art} title={head.title} line={head.line} sub={head.sub} palette={palette} />} />
      <MoveHint hint={hint} />
    </PicturePage>
  );
}

export default function ProphetPartScreen() {
  const { slug = '', part: asked = '' } = useLocalSearchParams<{ slug?: string; part?: string }>();
  const told = toldPage(slug);
  const palette = usePalette();
  if (!told) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  return storyPart(asked) === 'hadith' && told.story.hadith.length ? <HadithsPage {...told} /> : <SurahsPage {...told} />;
}

import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MessagesSquare } from 'lucide-react-native';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePageScroll, usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import PrevNext from '@/ui/PrevNext';
import type { Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { setCompact } from '@/lib/chrome';
import { goTo } from '@/lib/ways';
import { useGuiding } from '@/lib/guides';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { num } from '@shared/quran/arabicNumber';
import { fortyCollection, JIBRIL } from '@/lib/hadith';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';
import { scenesOfForty } from '@/lib/links';
import { FortyHadith } from '@/components/FortyHadith';
import { fromCompanion, type FortyEntry } from '@shared/hadith';

function FortyPage({ entry, at, pages, palette, onStep }: { entry: FortyEntry; at: number; pages: ReturnType<typeof usePicturePage>['pages']; palette: Palette; onStep: (at: number) => void }) {
  const onScroll = usePageScroll(pages, String(at));
  const bottom = useTabBarSpace();
  const unit = (id: string) => goTo({ pathname: '/hadith-unit', params: { unit: id } });
  const step = (to: number, name: string) => {
    const other = fortyCollection().entries[to];
    return other ? { name, label: other.heading, onPress: () => onStep(to) } : undefined;
  };
  return (
    <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 14 }}>
      <PageHead art="forty" title={entry.heading} sub={fromCompanion(entry.companion)} palette={palette} />
      <FortyHadith headed entry={entry} palette={palette} jibril={entry.n === 2 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Button Icon={MessagesSquare} label="المشاهد في صحيح مسلم" onPress={() => unit(JIBRIL.muslim)} />
          <Button Icon={MessagesSquare} label="رواية أبي هريرة في البخاري" onPress={() => unit(JIBRIL.bukhari)} />
        </View>
      )} />
      {scenesOfForty(entry).map(id => <SceneLinkCard key={id} id={id} palette={palette} />)}
      <PrevNext before={step(at - 1, 'الحديث السابق')} after={step(at + 1, 'الحديث التالي')} where={`${num(at + 1)} من ${num(fortyCollection().entries.length)}`} />
    </ScrollView>
  );
}

export default function HadithFortyScreen() {
  const { n = '' } = useLocalSearchParams<{ n?: string }>();
  const start = fortyCollection().entries.findIndex(entry => entry.n === Number(n));
  useStepDone('short', start >= 0);
  useStepDone('find', useGuiding('find'));
  const [index, setIndex] = useState(start);
  const { palette, pages, atHead } = usePicturePage('forty', String(index));
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const show = (at: number) => { setCompact(false); setIndex(at); router.setParams({ n: String(fortyCollection().entries[at].n) }); };
  return (
    <PicturePage palette={palette} atHead={atHead && start >= 0}>
      <TopBar back={back} />
      {start >= 0 && (
        <Pager data={fortyCollection().entries} index={index} onIndex={show} keyOf={entry => String(entry.n)}
          renderPage={entry => {
            const at = fortyCollection().entries.indexOf(entry);
            return <FortyPage entry={entry} at={at} pages={pages} palette={palette} onStep={show} />;
          }} />
      )}
    </PicturePage>
  );
}

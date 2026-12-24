import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MessagesSquare } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Button from '@/ui/Button';
import Pager from '@/ui/Pager';
import PrevNext from '@/ui/PrevNext';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { num } from '@shared/quran/arabicNumber';
import { fortyCollection, JIBRIL } from '@/lib/hadith';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';
import { scenesOfForty } from '@/lib/links';
import { FortyHadith } from '@/components/FortyHadith';
import type { FortyEntry } from '@shared/hadith';

function FortyPage({ entry, at, onStep }: { entry: FortyEntry; at: number; onStep: (at: number) => void }) {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const unit = (id: string) => goTo({ pathname: '/hadith-unit', params: { unit: id } });
  const step = (to: number, name: string) => {
    const other = fortyCollection().entries[to];
    return other ? { name, label: other.heading, onPress: () => onStep(to) } : undefined;
  };
  return (
    <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
      <FortyHadith entry={entry} palette={palette} jibril={entry.n === 2 && (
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
  const palette = usePalette();
  const { n = '' } = useLocalSearchParams<{ n?: string }>();
  const start = fortyCollection().entries.findIndex(entry => entry.n === Number(n));
  const [index, setIndex] = useState(start);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const show = (at: number) => { setIndex(at); router.setParams({ n: String(fortyCollection().entries[at].n) }); };
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {start >= 0 && (
        <Pager data={fortyCollection().entries} index={index} onIndex={show} keyOf={entry => String(entry.n)}
          renderPage={entry => <FortyPage entry={entry} at={fortyCollection().entries.indexOf(entry)} onStep={show} />} />
      )}
    </View>
  );
}

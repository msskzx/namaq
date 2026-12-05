import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { MessagesSquare } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Button from '@/ui/Button';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { JIBRIL, fortyEntry } from '@/lib/hadith';
import { FortyHadith } from '@/components/FortyHadith';

export default function HadithFortyScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { n = '' } = useLocalSearchParams<{ n?: string }>();
  const entry = fortyEntry(Number(n));
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  if (!entry) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  const unit = (id: string) => goTo({ pathname: '/hadith-unit', params: { unit: id } });
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <FortyHadith entry={entry} palette={palette} jibril={entry.n === 2 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button Icon={MessagesSquare} label="المشاهد في صحيح مسلم" onPress={() => unit(JIBRIL.muslim)} />
            <Button Icon={MessagesSquare} label="رواية أبي هريرة في البخاري" onPress={() => unit(JIBRIL.bukhari)} />
          </View>
        )} />
      </ScrollView>
    </View>
  );
}

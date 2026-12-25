import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { battleOf } from '@/lib/battles';
import { BattleView } from '@/components/BattleView';

export default function BattleScreen() {
  const { palette, onScroll } = usePicturePage('battles');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const battle = battleOf(slug);
  return (
    <PicturePage palette={palette} atHead={false}>
      <TopBar back={back} />
      {battle ? <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <BattleView battle={battle} palette={palette} page />
      </ScrollView> : null}
    </PicturePage>
  );
}

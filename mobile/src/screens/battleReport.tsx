import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { battleOf } from '@/lib/battles';
import { BattleReport, REPORTS_BOOK } from '@/components/BattleView';

export default function BattleReportScreen() {
  const bottom = useTabBarSpace();
  const { slug = '', n = '1' } = useLocalSearchParams<{ slug?: string; n?: string }>();
  const battle = battleOf(slug);
  const { palette, onScroll, atHead } = usePicturePage('battles');
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        {battle ? <PageHead art="battles" title={battle.name} sub={REPORTS_BOOK} palette={palette} /> : null}
        {battle ? <BattleReport battle={battle} n={Number(n)} palette={palette} /> : null}
      </ScrollView>
    </PicturePage>
  );
}

import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { battleChapter } from '@shared/stories/chapterBattles';
import { battleOf } from '@/lib/battles';
import { BattleView } from '@/components/BattleView';

export default function BattleScreen() {
  const { palette, onScroll, atHead } = usePicturePage('battles');
  const bottom = useTabBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const battle = battleOf(slug);
  useStepDone('battle', !!battle, battleChapter(slug) ? 'وصلت. ما جرى فيها في «قصصها»' : undefined);
  return (
    <PicturePage palette={palette} atHead={atHead && !!battle}>
      <TopBar back={back} />
      {battle ? <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 14 }}>
        <BattleView battle={battle} palette={palette} page />
      </ScrollView> : null}
    </PicturePage>
  );
}

import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { battleOf } from '@/lib/battles';
import { battlePart, battlePartHead, BattlePartView } from '@/components/BattleView';

export default function BattlePartScreen() {
  const bottom = useTabBarSpace();
  const { slug = '', part: asked = '' } = useLocalSearchParams<{ slug?: string; part?: string }>();
  const battle = battleOf(slug);
  const part = battlePart(asked);
  const head = battle && part ? battlePartHead(battle, part) : undefined;
  const { palette, onScroll, atHead } = usePicturePage(head?.art ?? 'battles');
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        {head ? <PageHead art={head.art} title={head.title} line={head.line} palette={palette} /> : null}
        {battle && part ? <BattlePartView battle={battle} part={part} palette={palette} /> : null}
      </ScrollView>
    </PicturePage>
  );
}

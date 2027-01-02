import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { toldPage } from '@shared/quran/prophets/told';
import ProphetPage from '@/components/prophets/ProphetPage';
import { useStepDone } from '@/lib/hooks/useStepDone';
import { goTo } from '@/lib/ways';
import Empty from '@/ui/Empty';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';

export default function ProphetScreen() {
  const { palette, onScroll, atHead } = usePicturePage('prophets');
  const top = useTopBarSpace();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const told = toldPage(slug);
  useStepDone('prophet', !!told);
  return (
    <PicturePage palette={palette} atHead={atHead && !!told}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/prophets'))} />
      {told ? <ProphetPage {...told} onScroll={onScroll} palette={palette} /> : <View style={{ paddingTop: top }}><Empty text="لا توجد قصة بهذا العنوان." palette={palette} /></View>}
    </PicturePage>
  );
}

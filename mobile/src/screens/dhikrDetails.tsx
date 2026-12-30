import { ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { dhikrById } from '@shared/adhkar';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { DhikrDetails } from '@/components/Adhkar';

export default function DhikrDetailsScreen() {
  const { palette, onScroll, atHead } = usePicturePage('adhkar');
  const bottom = useTabBarSpace();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const item = dhikrById(id);
  const back = () => (router.canGoBack() ? router.back() : goTo('/utilities'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom + 16, gap: 16 }}>
        <PageHead art="adhkar" title="تفاصيل الذكر" palette={palette} />
        {item && <DhikrDetails item={item} palette={palette} />}
      </ScrollView>
    </PicturePage>
  );
}

import { ScrollView } from 'react-native';
import { pageWay } from '@/lib/ways';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import SectionDoors from '@/ui/SectionDoors';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar from '@/ui/TopBar';

const DOORS = [
  { label: 'ترتيب السور', line: 'أحاديث وأقوال العلماء في ترتيبها', art: 'order', way: pageWay('/order-views') },
  { label: 'الصلة بين السور', line: 'تدبّر ما يربط كل سورة بالتي بعدها', art: 'links', way: pageWay('/order') },
] as const;

export default function NazmScreen() {
  const { palette, onScroll, atHead } = usePicturePage('nazm');
  const bottom = useTabBarSpace();
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="nazm" title="نظم السور" sub="ترتيب السور والصلة بينها" palette={palette} />
        <SectionDoors links={DOORS} palette={palette} />
      </ScrollView>
    </PicturePage>
  );
}

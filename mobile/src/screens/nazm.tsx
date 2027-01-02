import { ScrollView } from 'react-native';
import { SECTION_LINE } from '@/lib/sectionLines';
import { pageWay } from '@/lib/ways';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import SectionDoors from '@/ui/SectionDoors';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar from '@/ui/TopBar';

const DOORS = [
  { label: 'ترتيب السور', line: SECTION_LINE.order, art: 'order', way: pageWay('/order-views') },
  { label: 'الصلة بين السور', line: SECTION_LINE.links, art: 'links', way: pageWay('/order') },
] as const;

export default function NazmScreen() {
  const { palette, onScroll, atHead } = usePicturePage('nazm');
  const bottom = useTabBarSpace();
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom, gap: 12 }}>
        <PageHead art="nazm" title="نظم السور" line={SECTION_LINE.nazm} palette={palette} />
        <SectionDoors links={DOORS} palette={palette} />
      </ScrollView>
    </PicturePage>
  );
}

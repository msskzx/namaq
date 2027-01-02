import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageTitle from '@/ui/PageTitle';
import SectionDoors from '@/ui/SectionDoors';
import type { SectionLink } from '@/ui/SectionCards';
import { goTo, openUtility } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import { SECTION_LINE } from '@/lib/sectionLines';

const TOOLS: readonly SectionLink[] = [
  { label: 'الأذكار', line: SECTION_LINE.adhkar, art: 'adhkar', open: () => openUtility('adhkar') },
  { label: 'القبلة والصلاة', line: SECTION_LINE.qibla, art: 'prayer', open: () => openUtility('tools', 'qibla') },
  { label: 'المكتبة', line: 'كتب تقرؤها كاملة', art: 'library', open: () => goTo('/books') },
  { label: 'مدونتي', line: SECTION_LINE.saved, art: 'saved', open: () => goTo('/library') },
];

export default function ToolsScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <PageTitle text="الأدوات" />
        <SectionDoors links={TOOLS} palette={palette} />
      </ScrollView>
    </View>
  );
}

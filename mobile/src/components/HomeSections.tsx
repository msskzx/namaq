import { useWindowDimensions } from 'react-native';
import { LayoutGrid } from 'lucide-react-native';
import Chip from '@/ui/Chip';
import SectionCards, { type SectionLink } from '@/ui/SectionCards';
import { goTo } from '@/lib/ways';
import { homeSections } from '@/lib/settings';
import { isTablet } from '@/ui/column';
import type { Palette } from '@/lib/theme';

const SECTIONS: readonly (readonly SectionLink[])[] = [
  [
    { label: 'القرآن', art: 'mushaf', open: () => goTo('/quran') },
    { label: 'الحديث', art: 'hadith', open: () => goTo('/hadith') },
    { label: 'التراجم', art: 'person', open: () => goTo('/tarajim') },
  ],
  [
    { label: 'المشاهد', art: 'scenes', open: () => goTo('/scenes') },
    { label: 'الاختبارات', art: 'quiz', open: () => goTo('/quizzes') },
    { label: 'الأدوات', art: 'tools', open: () => goTo('/tools') },
  ],
];

export default function HomeSections({ palette }: { palette: Palette }) {
  const [open] = homeSections.use();
  const { width, height } = useWindowDimensions();
  return open ? <SectionCards rows={isTablet(width, height) ? [SECTIONS.flat()] : SECTIONS} palette={palette} /> : null;
}

export function SectionsChip({ palette }: { palette: Palette }) {
  const [open, setOpen] = homeSections.use();
  return <Chip label="" Icon={LayoutGrid} lit on={open} onPress={() => setOpen(!open)} accessibilityLabel={open ? 'أخفِ الأقسام' : 'أظهر الأقسام'} palette={palette} />;
}

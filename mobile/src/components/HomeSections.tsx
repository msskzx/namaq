import { useWindowDimensions } from 'react-native';
import { LayoutGrid } from 'lucide-react-native';
import Chip from '@/ui/Chip';
import type { SectionLink } from '@/ui/SectionCards';
import { HalfDoors } from '@/ui/SectionDoors';
import { goTo } from '@/lib/ways';
import { homeSections } from '@/lib/settings';
import { isTablet } from '@/ui/column';
import type { Palette } from '@/lib/theme';

const SECTIONS: readonly (SectionLink & { open: () => void })[] = [
  { label: 'القرآن', art: 'mushaf', open: () => goTo('/quran') },
  { label: 'الحديث', art: 'hadith', open: () => goTo('/hadith') },
  { label: 'التراجم', art: 'person', open: () => goTo('/tarajim') },
  { label: 'المشاهد', art: 'scenes', open: () => goTo('/scenes') },
  { label: 'الاختبارات', art: 'quiz', open: () => goTo('/quizzes') },
  { label: 'الأدوات', art: 'tools', open: () => goTo('/tools') },
];

export default function HomeSections() {
  const [open] = homeSections.use();
  const { width, height } = useWindowDimensions();
  return open ? <HalfDoors links={SECTIONS} across={isTablet(width, height) ? 3 : 2} /> : null;
}

export function SectionsChip({ palette }: { palette: Palette }) {
  const [open, setOpen] = homeSections.use();
  return <Chip label="" Icon={LayoutGrid} lit on={open} onPress={() => setOpen(!open)} accessibilityLabel={open ? 'أخفِ الأقسام' : 'أظهر الأقسام'} palette={palette} />;
}

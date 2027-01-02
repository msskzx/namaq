import type { ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { Compass, Feather, LayoutGrid } from 'lucide-react-native';
import IconGroup, { IconPill } from '@/ui/IconGroup';
import type { SectionLink } from '@/ui/SectionCards';
import { HalfDoors } from '@/ui/SectionDoors';
import { GuideStop, type Scroller } from '@/components/HubGuide';
import { finishStep, useGuiding } from '@/lib/guides';
import { goTo } from '@/lib/ways';
import { homeSections } from '@/lib/settings';
import { isTablet } from '@/ui/column';
import type { Palette } from '@/lib/theme';

const SECTIONS: readonly (SectionLink & { open: () => void })[] = [
  { label: 'القرآن', line: 'المصحف وعلومه', art: 'mushaf', open: () => goTo('/quran') },
  { label: 'الحديث', line: 'الحديث وعلومه', art: 'hadith', open: () => goTo('/hadith') },
  { label: 'التراجم', line: 'القصص والأخبار', art: 'people', open: () => goTo('/tarajim') },
  { label: 'المشاهد', line: 'رسوم تشرح المعنى', art: 'scenes', open: () => goTo('/scenes') },
  { label: 'الاختبارات', line: 'لك ولأصحابك', art: 'quiz', open: () => goTo('/quizzes') },
  { label: 'الأدوات', line: 'القبلة والأذكار', art: 'tools', open: () => goTo('/tools') },
];

export default function HomeSections({ scroll }: { scroll: Scroller }) {
  const [open] = homeSections.use();
  const { width, height } = useWindowDimensions();
  const guided = useGuiding('mushaf', 'section');
  const links = SECTIONS.map(link => ({
    ...link, open: () => { finishStep('section'); link.open(); },
    within: link.art === 'mushaf' ? (door: ReactNode) => <GuideStop step="mushaf" scroll={scroll} lights="this">{door}</GuideStop> : undefined,
  }));
  return open || guided ? <GuideStop step="section" scroll={scroll} edge><HalfDoors links={links} across={isTablet(width, height) ? 3 : 2} /></GuideStop> : null;
}

export function SectionsButton({ palette }: { palette: Palette }) {
  const [open, setOpen] = homeSections.use();
  if (open) return <IconPill name="الأقسام" label="أخفِ الأقسام" Icon={LayoutGrid} onPress={() => setOpen(false)} palette={palette} />;
  return (
    <IconGroup palette={palette} actions={[
      { name: 'الأقسام', label: 'أظهر الأقسام', Icon: LayoutGrid, onPress: () => setOpen(true), role: 'button' },
      { name: 'الاختبارات', Icon: Feather, onPress: () => goTo('/quizzes') },
      { name: 'الأدوات', Icon: Compass, onPress: () => goTo('/tools') },
    ]} />
  );
}

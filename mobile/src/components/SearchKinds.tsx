import { View } from 'react-native';
import { Text } from '@/ui/Text';
import SectionCards, { type SectionLink } from '@/ui/SectionCards';
import { goTo, openUtility } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { SECTION_LINE } from '@/lib/sectionLines';

const KINDS: readonly (readonly SectionLink[])[] = [
  [
    { label: 'السور', line: 'كل سورة وآياتها', art: 'ayat', open: () => goTo('/ayat') },
    { label: 'الحديث', line: 'الحديث وعلومه', art: 'hadith', open: () => goTo('/hadith') },
    { label: 'كل التراجم', line: 'قصصهم وأخبارهم', art: 'people', open: () => goTo('/people') },
  ],
  [
    { label: 'الغزوات والمعارك', line: SECTION_LINE.battles, art: 'battles', open: () => goTo('/battles') },
    { label: 'قصص الأنبياء', line: 'في القرآن والحديث', art: 'prophets', open: () => goTo('/prophets') },
    { label: 'الأذكار', line: SECTION_LINE.adhkar, art: 'adhkar', open: () => openUtility('adhkar') },
  ],
];

export function SearchKinds({ palette }: { palette: Palette }) {
  return (
    <View style={{ gap: 8 }}>
      <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15 }}>تصفّح</Text>
      <SectionCards rows={KINDS} palette={palette} />
    </View>
  );
}

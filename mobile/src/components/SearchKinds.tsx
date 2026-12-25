import { View } from 'react-native';
import { Text } from '@/ui/Text';
import SectionCards, { type SectionLink } from '@/ui/SectionCards';
import { goTo, openUtility } from '@/lib/ways';
import type { Palette } from '@/lib/theme';

const KINDS: readonly (readonly SectionLink[])[] = [
  [
    { label: 'السور', art: 'ayat', open: () => goTo('/ayat') },
    { label: 'الحديث', art: 'hadith', open: () => goTo('/hadith') },
    { label: 'كل التراجم', art: 'person', open: () => goTo('/people') },
  ],
  [
    { label: 'الغزوات والمعارك', art: 'battles', open: () => goTo('/atlas') },
    { label: 'قصص الأنبياء', art: 'prophets', open: () => goTo('/prophets') },
    { label: 'الأذكار', art: 'adhkar', open: () => openUtility('adhkar') },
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

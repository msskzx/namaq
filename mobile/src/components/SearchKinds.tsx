import { View } from 'react-native';
import { Text } from '@/ui/Text';
import Chip from '@/ui/Chip';
import { FEATURE_ICON } from '@/components/featureIcons';
import { goTo, openUtility } from '@/lib/ways';
import type { Palette } from '@/lib/theme';

const KINDS = [
  { label: 'السور', Icon: FEATURE_ICON.ayat, open: () => goTo('/ayat') },
  { label: 'كل التراجم', Icon: FEATURE_ICON.person, open: () => goTo('/people') },
  { label: 'الغزوات والمعارك', Icon: FEATURE_ICON.battles, open: () => goTo('/atlas') },
  { label: 'الحديث', Icon: FEATURE_ICON.hadith, open: () => goTo('/hadith') },
  { label: 'الأذكار', Icon: FEATURE_ICON.adhkar, open: () => openUtility('adhkar') },
];

export function SearchKinds({ palette }: { palette: Palette }) {
  return (
    <View style={{ gap: 8 }}>
      <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15 }}>تصفّح</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {KINDS.map(kind => <Chip key={kind.label} label={kind.label} Icon={kind.Icon} on={false} palette={palette} onPress={kind.open} />)}
      </View>
    </View>
  );
}

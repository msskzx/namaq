import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { type Palette } from '@/lib/theme';
import { headingLetters } from '@shared/lexicon/mukhtar';

export default function RootLetters({ heading, palette }: { heading: string | null; palette: Palette }) {
  if (!heading) return null;
  return (
    <View accessible accessibilityLabel={`المادة ${heading}`} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 16, marginBottom: 12 }}>
      {headingLetters(heading).map((letter, at) => (
        <View key={at} style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          {at > 0 && <View style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: palette.rule }} />}
          <Text style={{ color: palette.ink, fontSize: 30, lineHeight: 44 }}>{letter}</Text>
        </View>
      ))}
    </View>
  );
}

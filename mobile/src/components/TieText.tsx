import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

export default function TieText({ lines, palette }: { lines: readonly string[]; palette: Palette }) {
  return (
    <View style={{ gap: 6 }}>
      {lines.map(line => <Text key={line} style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' }}>{line}.</Text>)}
    </View>
  );
}

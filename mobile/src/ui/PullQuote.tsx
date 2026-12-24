import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import type { Palette } from '@/lib/theme';

export default function PullQuote({ saying, mark, tone, palette }: { saying: Passage; mark?: Passage; tone?: string; palette: Palette }) {
  const color = tone ?? palette.amber;
  return (
    <View style={{ borderTopWidth: 1, borderBottomWidth: 1, borderColor: color, paddingVertical: 30, paddingHorizontal: 18 }}>
      <Text style={{ color, fontSize: 34, lineHeight: 62, textAlign: 'center' }}>«<Preserved passage={saying} quran={palette.quote} selectable={false} />»{mark ? <Preserved passage={mark} quran={palette.quote} selectable={false} /> : null}</Text>
    </View>
  );
}

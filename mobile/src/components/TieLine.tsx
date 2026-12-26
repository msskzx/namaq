import { View, type LayoutChangeEvent } from 'react-native';
import { chainSentence, type Step } from '@shared/tarajimGraph';
import { Text } from '@/ui/Text';
import { tiesGraph, PROPHET, sentenceName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';

export default function TieLine({ ties, palette, headline = false, onLayout }: { headline?: boolean; ties: readonly Step[]; palette: Palette; onLayout?: (event: LayoutChangeEvent) => void }) {
  if (ties.length === 0) return null;
  const said = chainSentence(tiesGraph(), ties, node => (node.slug === PROPHET ? 'رسول الله ﷺ' : sentenceName(node)));
  if (headline) return <Text style={{ color: palette.ink, fontSize: 21, lineHeight: 36, textAlign: 'right' }}>{said}</Text>;
  return (
    <View onLayout={onLayout} style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, paddingBottom: 10, borderBottomWidth: 1, borderColor: palette.rule }}>
      <Text style={{ color: palette.muted, fontSize: 14 }}>الصلة</Text>
      <Text style={{ flex: 1, color: palette.ink, fontSize: 17, textAlign: 'right' }}>{said}</Text>
    </View>
  );
}

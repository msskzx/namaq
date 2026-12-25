import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

export type PairedFact = { label: string; values: string[] };

export default function FactPairs({ facts, ruled = false, palette }: { facts: PairedFact[]; ruled?: boolean; palette: Palette }) {
  if (!facts.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14, paddingTop: ruled ? 12 : 0, borderTopWidth: ruled ? 1 : 0, borderColor: `${palette.rule}66` }}>
      {facts.map(fact => (
        <View key={fact.label} style={{ minWidth: '50%', maxWidth: '100%', paddingLeft: 12 }}>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{fact.label}</Text>
          {fact.values.map(value => <Text key={value} style={{ color: palette.ink, fontSize: 17, lineHeight: 28, textAlign: 'right' }}>{value}</Text>)}
        </View>
      ))}
    </View>
  );
}

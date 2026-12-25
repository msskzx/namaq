import { View } from 'react-native';
import { sayingStart, type FortyEntry } from '@shared/hadith';
import { Text } from '@/ui/Text';
import Parted from '@/ui/Parted';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import { fortyCollection } from '@/lib/hadith';
import type { Palette } from '@/lib/theme';

function FortyCard({ entry, palette, onPress }: { entry: FortyEntry; palette: Palette; onPress: () => void }) {
  return (
    <Card palette={palette} pad={[10, 14]} gap={4} accessibilityRole="link" accessibilityHint="يفتح الحديث" onPress={onPress}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <Text style={{ color: palette.ink, fontSize: 15 }}>{entry.heading}</Text>
        <Text style={{ flexShrink: 1, color: palette.muted, fontSize: 14, textAlign: 'right' }}>{entry.companion}</Text>
      </View>
      <Text numberOfLines={3} style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{sayingStart(entry.text)}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {entry.named.map(book => <Chip key={book} label={book} on={false} small role="text" palette={palette} />)}
      </View>
    </Card>
  );
}

export const RAJAB_ADDED = 'ما زاده ابن رجب على الأربعين';

export function FortyList({ entries, palette, onOpen, ruled = false }: { entries: FortyEntry[]; ruled?: boolean; palette: Palette; onOpen: (n: number) => void }) {
  const card = (entry: FortyEntry, i: number) => (
    <Parted key={entry.n} line={ruled && i > 0}>
      <FortyCard entry={entry} palette={palette} onPress={() => onOpen(entry.n)} />
    </Parted>
  );
  const added = entries.filter(entry => entry.source);
  return <>
    {entries.filter(entry => !entry.source).map(card)}
    {added.length > 0 && <View style={{ marginTop: 8 }}><AddedHead palette={palette} /></View>}
    {added.map(card)}
  </>;
}

function AddedHead({ palette }: { palette: Palette }) {
  return (
    <View style={{ gap: 2 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 22, textAlign: 'right' }}>{RAJAB_ADDED}</Text>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{fortyCollection().books.ibnrajab.title}</Text>
    </View>
  );
}

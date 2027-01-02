import { ScrollView, View } from 'react-native';
import type { Tie } from '@shared/tarajimGraph';
import { pageLabel, saidBy } from '@shared/tarajim';
import { tiePassages } from '@shared/tarajimNames';
import { Text } from '@/ui/Text';
import Sheet from '@/ui/Sheet';
import Saying from '@/ui/Saying';
import Preserved from '@/ui/Preserved';
import type { Palette } from '@/lib/theme';
import { tiesGraph, personName } from '@/lib/tarajim';

type ShownTie = Pick<Tie, 'to' | 'link' | 'reversed'>;

export function TieSaying({ tie, palette }: { tie: ShownTie; palette: Palette }) {
  const inBook = { color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' } as const;
  const places = (tie.link.quotes ?? [tie.link]).map(quote => ({ quote, said: tiePassages(quote) }));
  return (
    <View style={{ gap: 18 }}>{places.map(({ quote, said }, at) => <View key={at} style={{ gap: 8 }}>
      <Saying by={said.length ? saidBy(quote) : undefined} palette={palette}>
        {said.length ? said.map((words, i) => <Text key={i} style={inBook}>«<Preserved passage={words} quran={palette.quote} selectable={false} />»</Text>)
          : <Text style={inBook}>{personName(tiesGraph().nodes.get(tie.to) ?? tie.link)}</Text>}
      </Saying>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>
        {quote.refs.length ? pageLabel(quote.refs) : ''}{tie.reversed ? '، من ترجمة الآخر' : ''}
      </Text>
    </View>)}</View>
  );
}

export default function TieSheet({ tie, onClose, palette }: { tie?: ShownTie; onClose: () => void; palette: Palette }) {
  return (
    <Sheet open={!!tie} onClose={onClose} palette={palette} title="الصلة">
      {tie && <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}><TieSaying tie={tie} palette={palette} /></ScrollView>}
    </Sheet>
  );
}

export function DoubtedSheet({ ties, open, onClose, palette }: { ties: readonly ShownTie[]; open: boolean; onClose: () => void; palette: Palette }) {
  const once = ties.filter((tie, i) => !tie.link.text || ties.findIndex(other => other.link.text === tie.link.text) === i);
  return (
    <Sheet open={open} onClose={onClose} palette={palette} title="ما اختُلف فيه">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 18 }}>
        {once.map(tie => <TieSaying key={tie.to} tie={tie} palette={palette} />)}
      </ScrollView>
    </Sheet>
  );
}

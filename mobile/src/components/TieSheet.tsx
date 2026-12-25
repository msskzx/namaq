import { ScrollView, View } from 'react-native';
import type { Tie } from '@shared/tarajimGraph';
import { pageLabel, saidBy, type PersonFact } from '@shared/tarajim';
import { Text } from '@/ui/Text';
import Sheet from '@/ui/Sheet';
import Saying from '@/ui/Saying';
import type { Palette } from '@/lib/theme';
import { tiesGraph, personName } from '@/lib/tarajim';

type ShownTie = Pick<Tie, 'to' | 'link' | 'reversed'>;

const eachQuoted = (text: string) => (text.includes('» «') ? `«${text}»` : text);

function Words({ fact, palette, name = '', note = '' }: { fact: Pick<PersonFact, 'text' | 'by' | 'refs' | 'anonymous'>; palette: Palette; name?: string; note?: string }) {
  return (
    <View style={{ gap: 8 }}>
      <Saying by={fact.text ? saidBy(fact) : undefined} palette={palette}>
        <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 32, textAlign: 'right' }}>{fact.text ? eachQuoted(fact.text) : name}</Text>
      </Saying>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{fact.refs.length ? pageLabel(fact.refs) : ''}{note}</Text>
    </View>
  );
}

export function TieSaying({ tie, palette }: { tie: ShownTie; palette: Palette }) {
  const { link, to, reversed } = tie;
  return (
    <View style={{ gap: 16 }}>
      <Words fact={link} name={personName(tiesGraph().nodes.get(to) ?? link)} note={reversed ? ' · من ترجمة الآخر' : ''} palette={palette} />
      {link.answer && <Words fact={link.answer} palette={palette} />}
    </View>
  );
}

export default function TieSheet({ tie, onClose, palette }: { tie?: ShownTie; onClose: () => void; palette: Palette }) {
  return (
    <Sheet open={!!tie} onClose={onClose} palette={palette}>
      {tie && <View style={{ padding: 16 }}><TieSaying tie={tie} palette={palette} /></View>}
    </Sheet>
  );
}

export function DoubtedSheet({ ties, open, onClose, palette }: { ties: readonly ShownTie[]; open: boolean; onClose: () => void; palette: Palette }) {
  const once = ties.filter((tie, i) => !tie.link.text || ties.findIndex(other => other.link.text === tie.link.text) === i);
  return (
    <Sheet open={open} onClose={onClose} palette={palette}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }}>
        {once.map(tie => <TieSaying key={tie.to} tie={tie} palette={palette} />)}
      </ScrollView>
    </Sheet>
  );
}

import { View } from 'react-native';
import { Send } from 'lucide-react-native';
import { ITQAN_KIND_NOTES, ITQAN_QUOTES, type OpeningCard, type OpeningKindId } from '@shared/quran/openingKinds';
import { scholarName, type OathScholar } from '@shared/quran/oathReadings';
import { likenessesIn } from '@shared/quran/wordMatch';
import { editionsOf } from '@shared/quiz/sources';
import { OathScholarChips } from '@/components/OathScholars';
import { OpeningRows } from '@/components/OpeningRows';
import MarkLegend from '@/components/MarkLegend';
import { openingList } from '@/lib/quranViews';
import { shareCard } from '@/lib/shareImage';
import type { Palette } from '@/lib/theme';
import { Text } from '@/ui/Text';
import IconButton from '@/ui/IconButton';
import SaveButton from '@/ui/SaveButton';
import { CARD_PAD, CardWithRow } from '@/ui/Card';
import { CardPicture } from '@/ui/CardShare';
import type { HeadArt } from '@/ui/headArt';
import type { Quote, Source } from '@/ui/sourceSlot';

export const OPENING_ART: Record<OpeningKindId, HeadArt> = { praise: 'praise', letters: 'letters', call: 'call', statement: 'statement', oath: 'oaths', condition: 'condition', command: 'command', question: 'question', prayer: 'prayer_against', reason: 'reason' };

const quoted = (quotes: readonly Quote[]): Source[] => quotes.map(quote => ({ line: quote.cite ?? '', quotes: [quote], editions: editionsOf([quote]) }));

export default function Opening({ card, sole, by, palette, onLayout }: { card: OpeningCard; sole: boolean; by: OathScholar | null; palette: Palette; onLayout?: (y: number) => void }) {
  const kindQuote = by === 'ibn-qayyim' && card.kind === 'oath' ? undefined : ITQAN_QUOTES.find(quote => quote.kind === card.kind);
  const sources = quoted([...(kindQuote ? [kindQuote] : []), ...(card.refs ?? [])]);
  const kindSource: Source[] = kindQuote ? [{ line: kindQuote.cite, quotes: [kindQuote, ...(ITQAN_KIND_NOTES[card.kind] ?? [])] }] : [];
  const cardSource: Source[] = card.refs ? [{ line: card.refs[0].cite!, quotes: card.refs }] : [];
  const marks = likenessesIn(card.rows.flatMap(row => row.words.map(word => ('text' in word ? word.mark?.kind : undefined))));
  const share = () => shareCard({ content: width => (
    <CardPicture width={width} palette={palette} pad={[0, CARD_PAD]} sources={sources}>
      <Text style={{ color: palette.ink, fontSize: 19, textAlign: 'right', paddingVertical: 8 }}>{card.title}</Text>
      <OpeningRows card={card} palette={palette} still edge={CARD_PAD} />
    </CardPicture>
  ) });
  return (
    <View style={{ marginBottom: 20, gap: 2 }} onLayout={onLayout && (e => onLayout(e.nativeEvent.layout.y))}>
      {!sole && <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right', paddingBottom: 4 }}>
        {card.title}{by && card.kind === 'oath' ? <Text style={{ color: palette.muted, fontSize: 13, fontWeight: '400' }}>{` · عند ${scholarName(by)}`}</Text> : null}
      </Text>}
      <CardWithRow uncapped="home" palette={palette} pad={[0, 16]} clip bleed source={[...kindSource, ...cardSource]}
        foot={<MarkLegend kinds={marks} palette={palette} />} row={<>
        {openingList().some(each => each.id === card.id) && <SaveButton saves={{ kind: 'opening', item: card.id, text: card.title }} />}
        <IconButton name="شارك" Icon={Send} label={`شارك ${card.title}`} onPress={share} />
      </>}>
        <OpeningRows card={card} palette={palette} conditions under={card.kind === 'oath' ? surah => <OathScholarChips surah={surah} palette={palette} /> : undefined} />
      </CardWithRow>
    </View>
  );
}

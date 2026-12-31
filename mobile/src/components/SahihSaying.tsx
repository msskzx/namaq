import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { sahihQuoteWords } from '@shared/hadith/reportText';
import { sahihLabel, sahihPlace, sahihSources, type PersonFact, type SahihQuote } from '@shared/tarajim';
import { Text } from '@/ui/Text';
import Preserved from '@/ui/Preserved';
import EdgeBar from '@/ui/EdgeBar';
import Folded from '@/ui/Folded';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import OpenButton from '@/ui/OpenButton';
import OpenPart from '@/ui/OpenPart';
import type { Palette } from '@/lib/theme';
import { openSahih } from '@/lib/ways';
import { useLinked } from '@/lib/linksOff';

// `sahihQuoteWords` reads these four alone; its own type asks for the printed place too, and a change in shared/hadith rebuilds the phone's database lock.
type SahihWords = Pick<SahihQuote, 'book' | 'n' | 'isnad' | 'words'>;

export function Route({ quote, names, palette, size, tone, marked, selectable = true }: { quote: SahihWords; names: readonly string[]; palette: Palette; size: number; tone?: string; marked?: boolean; selectable?: boolean }) {
  const { isnad, lead, words } = sahihQuoteWords(quote as SahihQuote, names);
  return (
    <View style={{ gap: 4 }}>
      {isnad ? <Preserved passage={isnad} quran={palette.quote} selectable={selectable} style={{ color: palette.muted, fontSize: 15, lineHeight: 26, textAlign: 'right' }} /> : null}
      <EdgeBar tone={tone ?? palette.rule}>
        <Text style={{ color: marked ? palette.green : palette.ink, fontSize: size, lineHeight: size * 1.7, textAlign: 'right' }}>
          {lead ? <Preserved passage={lead} quran={palette.quote} style={{ color: palette.muted }} selectable={false} /> : null}
          {words.map((piece, i) => <Preserved key={i} passage={piece.passage} quran={palette.quote} style={piece.name ? { fontWeight: '700' } : undefined} selectable={false} />)}
        </Text>
      </EdgeBar>
    </View>
  );
}

export function OtherRoutes({ quotes, names, palette }: { quotes: readonly SahihQuote[]; names: readonly string[]; palette: Palette }) {
  if (!quotes.length) return null;
  return (
    <Folded credit={`روايات أخرى في الصحيحين (${num(quotes.length)})`} palette={palette}>
      {quotes.map(quote => (
        <Folded key={`${quote.book}${quote.n}${quote.route ?? ''}`} credit={sahihPlace(quote)} palette={palette}>
          <Route quote={quote} names={names} palette={palette} size={16} tone={palette.rule} />
        </Folded>
      ))}
    </Folded>
  );
}

export default function SahihSaying({ fact, names, palette, tone, marked, onOpen, hint }: { fact: PersonFact; names: readonly string[]; palette: Palette; tone?: string; marked?: boolean; onOpen?: () => void; hint?: string }) {
  const [first, ...rest] = fact.sahih!;
  const books = sourcesOf(sahihSources(fact));
  const linked = useLinked();
  const place = sahihPlace(first);
  const openHadith = () => openSahih(first.book, first.n);
  const open = onOpen ? { onPress: onOpen, hint: hint ?? 'يفتح الترجمة' } : linked ? { onPress: openHadith, hint: `يفتح ${place}` } : undefined;
  return (
    <View style={{ gap: 4 }}>
      {open ? <OpenPart {...open}><Route quote={first} names={names} palette={palette} size={18} tone={tone} marked={marked} selectable={false} /></OpenPart>
        : <Route quote={first} names={names} palette={palette} size={18} tone={tone} marked={marked} />}
      <View style={{ flexDirection: 'row' }}>
        <OpenButton what="الحديث" label={`افتح ${place}`} onPress={openHadith} />
      </View>
      <SourceLine label={sahihLabel(fact)} sources={books} named={books} palette={palette} small />
      <OtherRoutes quotes={rest} names={names} palette={palette} />
    </View>
  );
}

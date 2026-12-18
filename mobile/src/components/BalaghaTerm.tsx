import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { SharedCard } from '@/ui/CardShare';
import { sourcesOf } from '@/ui/SourceLine';
import Chip from '@/ui/Chip';
import { num } from '@shared/quran/arabicNumber';
import { partLit } from '@shared/quran/quranText/bands';
import { examplePassage, exampleSource, termPassage, termSource, type BalaghaTerm, type TermExample, type TermQuote } from '@shared/quran/balaghaTerms';
import type { Passage } from '@shared/bookText';
import { surahNames } from '@/lib/branches';
import { placesLabel } from '@shared/quran/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import { openMushaf } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import LitAyat from './quran/text/LitAyat';
import { useLinked } from '@/lib/linksOff';
import Preserved from '@/ui/Preserved';
import OpenPart from '@/ui/OpenPart';
import { balaghaExampleWords } from '@shared/quran/balaghaBooks';
import { ayahRuns } from '@shared/quran/ayahRuns';

export const bookLine = (size: number) => size * 1.85;

export function BookWords({ passage, palette, size = 18, selectable = true }: { passage: Passage; palette: Palette; size?: number; selectable?: boolean }) {
  return (
    <Preserved passage={passage} quran={palette.quote} selectable={selectable} style={{ color: palette.ink, fontSize: size, lineHeight: bookLine(size), textAlign: 'right', writingDirection: 'rtl' }} />
  );
}

const BY: Record<TermQuote['book'], string> = { itqan: 'السيوطي، الإتقان', talkhis: 'القزويني، تلخيص المفتاح' };

export function TermQuotes({ term, head, palette }: { term: BalaghaTerm;
  head?: React.ReactNode; palette: Palette }) {
  const mixed = new Set(term.quotes.map(quote => quote.book)).size > 1;
  return (
    <SharedCard palette={palette} pad={[10, 14]} gap={4} source={sourcesOf(term.quotes.map(termSource))} shareHead={head} shareLabel={`شارك ${term.defines ? 'تعريفه' : 'كلام الكتاب فيه'}`}
      saves={{ kind: 'term', item: term.name, text: term.name }}>
      {term.defines && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تعريفه</Text>}
      {term.quotes.map((quote, i) => (
        <View key={`${quote.book}${quote.id}/${i}`}>
          <BookWords passage={termPassage(quote)} palette={palette} />
          {mixed && quote.book !== term.quotes[i + 1]?.book && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', marginBottom: 8 }}>{BY[quote.book]}</Text>}
        </View>
      ))}
    </SharedCard>
  );
}

export const ayatName = (ayat: string[]) => placesLabel(ayat, surahNames);

export function ExampleAyat({ example, palette }: { example: Pick<TermExample, 'entry' | 'ayat'>; palette: Palette }) {
  return <LitAyat ayat={example.ayat.map(key => ({ key, words: ayahMushafWords(key), lit: partLit(balaghaExampleWords(example, key), ayahMushafWords(key).length), number: Number(key.split(':')[1]) }))} menu={example.ayat} palette={palette} />;
}

export function TermExampleCard({ example, head, palette }: { example: TermExample & { inDefinition?: boolean }; head?: React.ReactNode; palette: Palette }) {
  const linked = useLinked();
  return (
    <SharedCard palette={palette} pad={[10, 14]} gap={6} source={sourcesOf([exampleSource(example)])} shareHead={head} shareLabel={`شارك المثال ${ayatName(example.ayat)}`}
      saves={{ kind: 'itqan', item: String(example.entry), text: `مثال من الإتقان: ${ayatName(example.ayat)}` }} row={ayahRuns(example.ayat, key => key).length === 1 &&
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 4 }}>
        {example.ayat.map(key => {
          const [surah, number] = key.split(':').map(Number);
          const name = `${surahNames[surah] ?? num(surah)} ${num(number)}`;
          return <Chip key={key} small label={name} on={false} palette={palette} accessibilityLabel={linked ? `افتح ${name} في المصحف` : undefined} role={linked ? 'button' : 'text'} onPress={linked ? () => openMushaf(key) : undefined} />;
        })}
      </View>}>
      <ExampleAyat example={example} palette={palette} />
      <View style={{ height: 1, backgroundColor: palette.rule, opacity: 0.6 }} />
      {linked && example.ayat.length === 1 ? <OpenPart onPress={() => openMushaf(example.ayat[0])} hint="يفتح الآية في المصحف">
        {example.inDefinition
          ? <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>ذكرها في كلامه المنقول في التعريف أعلاه.</Text>
          : <BookWords passage={examplePassage(example)} palette={palette} selectable={false} />}
      </OpenPart> : example.inDefinition
        ? <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>ذكرها في كلامه المنقول في التعريف أعلاه.</Text>
        : <BookWords passage={examplePassage(example)} palette={palette} />}
    </SharedCard>
  );
}

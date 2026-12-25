import { useContext } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { SharedCard } from '@/ui/CardShare';
import { OpenCards } from '@/ui/cardContext';
import { sourcesOf } from '@/ui/SourceLine';
import { partLit } from '@shared/quran/quranText/bands';
import { exampleLead, exampleRest, exampleSource, termPassage, termSource, type BalaghaTerm, type TermExample, type TermQuote } from '@shared/quran/balaghaTerms';
import type { Passage } from '@shared/bookText';
import { surahNames } from '@/lib/branches';
import { placesLabel } from '@shared/quran/branches';
import { ayahMushafWords } from '@/lib/mushaf';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import OpenButton from '@/ui/OpenButton';
import { openAyahPage } from '@/lib/ways';
import OpenPart from '@/ui/OpenPart';
import LitAyat from './quran/text/LitAyat';
import Preserved from '@/ui/Preserved';
import EdgeBar from '@/ui/EdgeBar';
import { balaghaExampleWords } from '@shared/quran/balaghaBooks';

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
    <SharedCard uncapped="home" palette={palette} pad={[10, 14]} gap={4} source={sourcesOf(term.quotes.map(termSource))} shareHead={head} shareLabel={`شارك ${term.defines ? 'تعريفه' : 'كلام الكتاب فيه'}`}
      saves={{ kind: 'term', item: term.name, text: term.name }}>
      {term.defines && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تعريفه</Text>}
      {term.quotes.map((quote, i) => (
        <View key={`${quote.book}${quote.id}/${i}`}>
          <Said palette={palette}><BookWords passage={termPassage(quote)} palette={palette} /></Said>
          {mixed && quote.book !== term.quotes[i + 1]?.book && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', marginBottom: 8 }}>{BY[quote.book]}</Text>}
        </View>
      ))}
    </SharedCard>
  );
}

const EDGE = 14;

export const ayatName = (ayat: string[]) => placesLabel(ayat, surahNames);

export function Said({ palette, children }: { palette: Palette; children: React.ReactNode }) {
  return <EdgeBar tone={palette.rule} width={2}>{children}</EdgeBar>;
}

export function ExampleAyat({ example, onOpen, edge = EDGE, palette }: { edge?: number; example: Pick<TermExample, 'entry' | 'ayat'>; onOpen?: { onPress: () => void; hint: string }; palette: Palette }) {
  return <LitAyat named read="tap" onOpen={onOpen} readLabel={([first]) => `افتح ${ayatName([first])} في المصحف`} edge={edge} ayat={example.ayat.map(key => ({ key, words: ayahMushafWords(key), lit: partLit(balaghaExampleWords(example, key), ayahMushafWords(key).length), number: Number(key.split(':')[1]) }))} menu={example.ayat} palette={palette} />;
}

export function ExampleView({ example, size = 18, onOpen, edge, palette }: { edge?: number; example: TermExample & { inDefinition?: boolean }; size?: number; onOpen?: { onPress: () => void; hint: string }; palette: Palette }) {
  const lead = example.inDefinition ? undefined : exampleLead(example);
  const rest = example.inDefinition ? undefined : exampleRest(example);
  const said = (passage: NonNullable<typeof lead>) => {
    const words = <Said palette={palette}><BookWords passage={passage} palette={palette} size={size} selectable={!onOpen} /></Said>;
    return onOpen ? <OpenPart {...onOpen}>{words}</OpenPart> : words;
  };
  return (
    <View style={{ gap: 6 }}>
      {lead && said(lead)}
      <ExampleAyat example={example} onOpen={onOpen} edge={edge} palette={palette} />
      {rest && said(rest)}
    </View>
  );
}

export function TermExampleCard({ example, head, palette }: { example: TermExample & { inDefinition?: boolean }; head?: React.ReactNode; palette: Palette }) {
  const open = useContext(OpenCards);
  const edge = open ? PAGE_GUTTER : EDGE;
  const leads = !example.inDefinition && !!exampleLead(example);
  const note = example.inDefinition && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>ذكرها في كلامه المنقول في التعريف أعلاه.</Text>;
  return (
    <SharedCard uncapped="home" palette={palette} pad={[0, edge]} clip bleed={open} lead={<OpenButton what="الآية" label={`افتح صفحة ${ayatName(example.ayat.slice(0, 1))}`} onPress={() => openAyahPage(example.ayat[0], 'balagha')} />} source={sourcesOf([exampleSource(example)])} shareHead={head} shareLabel={`شارك المثال ${ayatName(example.ayat)}`}
      saves={{ kind: 'itqan', item: String(example.entry), text: `مثال من الإتقان: ${ayatName(example.ayat)}` }}>
      <View style={{ paddingTop: leads ? 10 : 0, paddingBottom: 10, gap: 6 }}>
        <ExampleView example={example} edge={edge} palette={palette} />
        {note}
      </View>
    </SharedCard>
  );
}

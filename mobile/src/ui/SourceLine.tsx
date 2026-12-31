import { inlineQuote } from '@shared/wholeWords';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { BookMarked } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import Sheet from '@/ui/Sheet';
import { Tap } from '@/ui/Tap';
import PlaceLinks, { BookToGet } from '@/ui/PlaceLinks';
import Preserved from '@/ui/Preserved';
import type { Palette } from '@/lib/theme';
import type { Quote, Source } from '@/ui/sourceSlot';
import { fitted, REST } from '@/ui/sourceFit';
import { mergeSources, notesOf, sourceEntries, type QuizSource } from '@shared/quiz/sources';
import { inBookOf } from '@shared/inApp';
import { mutashabihQuote } from '@shared/quran/mutashabih/quoteText';
import { siyarQuote } from '@shared/hadith/siyarQuoteText';

export const sourcesOf = (sources: QuizSource[]): Source[] => sourceEntries(sources);

const LINE = { fontSize: 13, textAlign: 'right' as const };
export default function SourceLine({ named, sources, palette, label, small = false, read }: {
  named?: Source[]; sources: Source[]; palette: Palette;
  label?: string;
  small?: boolean;
  read?: { onPress: () => void; label: string } }) {
  const [open, setOpen] = useState(false);
  const [room, setRoom] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  if (!sources.length) return null;
  const names = label ? [label] : [...new Set((named ?? sources).flatMap(source => source.fit ?? [source.line]))];
  const line = names.join('، ');
  const fit = fitted(names, room, widths);
  const books = mergeSources(sources);
  const told = books.filter(source => source.quotes.length || source.links?.length);
  const shown = told.length ? told : books;
  return (
    <>
      <Tap onPress={read?.onPress ?? (() => setOpen(true))} accessibilityRole={read ? 'link' : 'button'} accessibilityLabel={read?.label ?? `المصدر: ${line}`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: small ? 0 : 12, minHeight: small ? 44 : 32 }}>
        <BookMarked size={15} color={palette.muted} />
        <View style={{ flex: 1 }} onLayout={e => setRoom(e.nativeEvent.layout.width)}>
          <Text numberOfLines={1} style={{ ...LINE, color: palette.muted }}>{fit}</Text>
          <View pointerEvents="none" aria-hidden style={{ position: 'absolute', top: 0, height: 0, width: 10000, overflow: 'hidden', opacity: 0, flexDirection: 'row', alignItems: 'flex-start' }}>
            {[...names.map(name => `${name}، `), REST].map(piece => (
              <Text key={piece} style={LINE} onLayout={e => { const w = e.nativeEvent.layout.width; setWidths(was => (was[piece] === w ? was : { ...was, [piece]: w })); }}>{piece}</Text>
            ))}
          </View>
        </View>
      </Tap>
      <Sheet open={open} onClose={() => setOpen(false)} palette={palette} title="المصادر">
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          {shown.map((source, at) => <Book key={`${at}:${source.line}`} source={source} first={at === 0} onClose={() => setOpen(false)} palette={palette} />)}
          {notesOf(books).map(note => (
            <Text key={note} style={{ ...DETAIL(palette), paddingTop: 12, marginTop: 12, borderTopWidth: 1, borderColor: palette.rule }}>{note}</Text>
          ))}
        </ScrollView>
      </Sheet>
    </>
  );
}

const QUOTE = (palette: Palette) => ({ color: palette.ink, fontSize: 15, lineHeight: 26, textAlign: 'right' as const });
const DETAIL = (palette: Palette) => ({ color: palette.muted, fontSize: 13, lineHeight: 21, textAlign: 'right' as const });

const readOf = (quote: Quote) => quote.read ?? (quote.url ? inBookOf(quote.url, quote.text) : undefined);

function Book({ source, first, onClose, palette }: { source: Source; first: boolean; onClose: () => void; palette: Palette }) {
  const editions = source.editions ?? [];
  const quotes = [...source.quotes.filter(quote => quote.url || quote.cite || !editions.some(edition => quote.text === edition || quote.text.endsWith(`، ${edition}`))),
    ...(source.links ?? []).map((link): Quote => ({ text: '', cite: link.label, url: link.url }))];
  const reads = quotes.flatMap(quote => readOf(quote) ?? []);
  const held = reads.filter((read, at) => reads.findIndex(other => other.book === read.book) === at);
  return (
    <View style={{ gap: 4, paddingTop: first ? 4 : 12, marginTop: first ? 0 : 12, borderTopWidth: first ? 0 : 1, borderColor: palette.rule }}>
      <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700', textAlign: 'right' }}>{source.line}</Text>
      {editions.map(edition => <Text key={edition} style={DETAIL(palette)}>{edition}</Text>)}
      {held.map(read => <BookToGet key={read.book} read={read} palette={palette} />)}
      {quotes.map((quote, i) => <Cited key={`${i}:${quote.text}`} quote={quote} apart={i > 0 && !!quotes[i - 1].url} onClose={onClose} palette={palette} />)}
    </View>
  );
}

function Cited({ quote, apart, onClose, palette }: { quote: Quote; apart: boolean; onClose: () => void; palette: Palette }) {
  const { url, cite } = quote;
  const words = quote.words ?? (quote.cited ? mutashabihQuote(quote.cited) : url ? siyarQuote(quote.text, url) : undefined);
  const place = cite ? `، ${cite}` : '';
  const said = words
    ? <Text style={QUOTE(palette)}>«<Preserved inline passage={words} between=" … " quran={palette.quote} selectable={false} style={QUOTE(palette)} />»{place}</Text>
    : null;
  if (!url) return said ?? <Text style={quote.text.startsWith('«') ? QUOTE(palette) : DETAIL(palette)}>{inlineQuote(quote.text)}{cite ? ` ${cite}` : ''}</Text>;
  return (
    <View style={{ marginTop: apart ? 10 : 0 }}>
      {said ?? (quote.text || cite ? <Text style={QUOTE(palette)}>{quote.text ? `«${inlineQuote(quote.text)}»${place}` : cite}</Text> : null)}
      <PlaceLinks url={url} read={readOf(quote)} place={cite} onClose={onClose} palette={palette} />
    </View>
  );
}

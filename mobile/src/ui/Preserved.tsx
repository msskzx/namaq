import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { View, type LayoutChangeEvent, type TextStyle } from 'react-native';
import { bookText, type Passage } from '@shared/bookText';
import type { CopyPiece } from '@shared/copyText';
import { litRuns } from '@shared/litRuns';
import { inlineQuote, keepRuns, textRuns, wordCount, type Run } from '@shared/wholeWords';
import { Text } from '@/ui/Text';
import { useCopied, useSettling } from '@/ui/copySlot';
import QuranWords from '@/components/quran/text/QuranWords';

const MORE = ' …';
const HIDDEN = { position: 'absolute', left: 0, right: 0, top: 0, opacity: 0 } as const;

type Search = { key: string; width: number; cap: number; fits: number; over: number };

// see docs/release-plan.md
export type Marks = { runs: (text: string) => readonly { text: string; mark?: string }[]; looks: Readonly<Record<string, TextStyle>> };

export default function Preserved({ passage, inline, quran, style, lines, lit = [], band, selectable = !lines, between = ' ', marks, quranOpen = false, cut = false, quoteAction, onOpening }: { passage: Passage | readonly Passage[]; quran: string;
  inline?: boolean; style?: TextStyle; lines?: number; lit?: readonly string[]; band?: string; selectable?: boolean; between?: string; marks?: Marks;
  quranOpen?: boolean; cut?: boolean; quoteAction?: (quote: string) => (() => void) | undefined; onOpening?: (quote: ComponentRef<typeof View>) => void }) {
  const pieces: readonly Passage[] = 'book' in passage ? [passage] : passage;
  const marked = (text: string) => {
    if (!marks) return text;
    const runs = marks.runs(text);
    if (runs.map(run => run.text).join('') !== text) throw new Error('marks must keep every letter of the book in place');
    return runs.map((run, k) => <Text key={k} style={run.mark ? marks.looks[run.mark] : undefined}>{run.text}</Text>);
  };
  const texts = pieces.map(piece => inline ? inlineQuote(bookText(piece.text)) : bookText(piece.text));
  useCopied(() => ({ kind: 'words', text: `${texts.join(between)}${cut ? MORE : ''}` }));
  const highlight = (text: string, i: number) => litRuns(text, lit).map((part, j) => (
    <Text key={`${i}-${j}`} style={part.lit && band ? { backgroundColor: band } : undefined}>{marked(part.text)}</Text>
  ));
  const quoteRun = (text: string, key: number) => {
    const press = quoteAction?.(text);
    const words = <QuranWords key={key} style={{ color: quran }}>{lit.length ? highlight(text, key) : marked(text)}</QuranWords>;
    return press ? <Text key={key} accessibilityRole="link" onPress={press}>{words}</Text> : words;
  };
  const body = (shown: readonly (readonly Run[])[], short: boolean) => shown.map((runs, at) => (
    <Text key={at}>
      {at > 0 ? between : ''}
      {runs.map((run, i) => (run.quran
        ? quoteRun(run.text, i)
        : highlight(run.text, i)))}
      {short && at === shown.length - 1 ? MORE : ''}
    </Text>
  ));
  const quote = useRef<ComponentRef<typeof View>>(null);
  const opening = onOpening && textRuns(texts, quranOpen)[0]?.[0];
  const whole = <Text selectable={selectable} style={style}>{body(textRuns(texts, quranOpen), cut)}</Text>;
  if (!lines && opening?.quran) return (
    <View>
      {whole}
      <View ref={quote} collapsable={false} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={HIDDEN}
        onLayout={() => { if (quote.current) onOpening?.(quote.current); }}>
        <Text style={style}>{body(pastQuote(texts, opening, quranOpen), false)}</Text>
      </View>
    </View>
  );
  if (!lines) return whole;
  return <WholeLines texts={texts} open={quranOpen} lines={lines} style={style} selectable={selectable} body={body} />;
}

function pastQuote(texts: readonly string[], first: Run, open: boolean): Run[][] {
  const total = wordCount(texts, open);
  const reads = (kept: Run[][]) => kept.flat().slice(1).some(run => /\p{L}/u.test(run.text));
  let words = first.text.trim().split(/\s+/).length + 1;
  while (words < total && !reads(keepRuns(texts, words, open))) words += 1;
  return keepRuns(texts, words, open);
}

export const passagesPiece = (passages: readonly Passage[], cuts: readonly boolean[]): CopyPiece => ({ kind: 'words', text: passages.map((piece, i) => `${bookText(piece.text)}${cuts[i] ? MORE : ''}`).join(' ') });

export function CopyPassages({ passages, cut = false }: { passages: readonly Passage[]; cut?: boolean }) {
  useCopied(() => passagesPiece(passages, passages.map((_, i) => cut && i === passages.length - 1)));
  return null;
}

function WholeLines({ texts, open, lines, style, selectable, body }: { texts: readonly string[]; open: boolean; lines: number; style?: TextStyle; selectable: boolean;
  body: (shown: readonly (readonly Run[])[], cut: boolean) => ReactNode }) {
  const total = wordCount(texts, open);
  const key = texts.join(' ');
  const fresh = (width: number, cap: number): Search => ({ key, width, cap, fits: 0, over: total + 1 });
  const current = (was: Search) => (was.key === key ? was : fresh(was.width, was.cap));
  const [kept, setSearch] = useState<Search>(() => fresh(0, 0));
  const now = current(kept);
  const ready = now.width > 0 && now.cap > 0;
  const settled = ready && now.over === now.fits + 1;
  useSettling(!settled);
  const trying = now.over === total + 1 ? total : Math.floor((now.fits + now.over) / 2);
  const shown = Math.max(1, now.fits);
  const text = { ...style, flex: undefined };
  const width = (event: LayoutChangeEvent) => {
    const seen = event.nativeEvent.layout.width;
    setSearch(was => (current(was).width === seen ? current(was) : fresh(seen, was.cap)));
  };
  const cap = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    setSearch(was => (!height || current(was).cap === height ? current(was) : fresh(was.width, height)));
  };
  const tried = (event: LayoutChangeEvent) => {
    const fits = event.nativeEvent.layout.height <= now.cap + 1;
    setSearch(was => {
      const at = current(was);
      if (at.width !== now.width || at.cap !== now.cap || at.fits !== now.fits || at.over !== now.over) return at;
      return fits ? { ...at, fits: trying } : { ...at, over: trying };
    });
  };
  return (
    <View onLayout={width} style={{ flex: style?.flex, flexShrink: 1 }}>
      <Text selectable={selectable} numberOfLines={lines} style={[text, { opacity: settled ? 1 : 0 }]}>
        {settled ? body(keepRuns(texts, shown, open), shown < total) : body(textRuns(texts, open), false)}
      </Text>
      <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={HIDDEN}>
        <Text onLayout={cap} numberOfLines={lines} style={text}>{body(textRuns(texts, open), false)}</Text>
        {ready && !settled && <Text key={`${trying}:${now.width}`} onLayout={tried} style={text}>{body(keepRuns(texts, trying, open), trying < total)}</Text>}
      </View>
    </View>
  );
}

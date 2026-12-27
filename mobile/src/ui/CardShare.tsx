import { createContext, useContext, useMemo, useState } from 'react';
import { View } from 'react-native';
import { BookMarked, Send } from 'lucide-react-native';
import Card, { CARD_PAD, CardWithRow } from '@/ui/Card';
import { useInsideCard } from '@/ui/cardContext';
import IconButton from '@/ui/IconButton';
import MoreMenu from '@/ui/MoreMenu';
import SaveButton, { useSave, type Saves } from '@/ui/SaveButton';
import { Text } from '@/ui/Text';
import { useCopied } from '@/ui/copySlot';
import { RowSlot, type Slot } from '@/ui/cardContext';
import { SourceSlotContext } from '@/ui/sourceSlot';
import type { Source } from '@/ui/sourceSlot';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { shareCard } from '@/lib/shareImage';
import { mergeSources } from '@shared/quiz/sources';

const NO_ROW: Slot = { set: () => {} };

export function CardPicture({ head, sources, width, palette, pad = 0, gap, bleed = false, children }: { head?: React.ReactNode; sources?: Source[]; width: number;
  palette: Palette; bleed?: boolean;
  pad?: React.ComponentProps<typeof Card>['pad']; gap?: number; children: React.ReactNode }) {
  const [inner, setInner] = useState<Record<string, Source[]>>({});
  const slot = useMemo(() => ({ set: (id: string, source: Source[] | null) => setInner(now => {
    if (source ? JSON.stringify(now[id]) === JSON.stringify(source) : !(id in now)) return now;
    const next = { ...now };
    if (source) next[id] = source; else delete next[id];
    return next;
  }) }), []);
  return (
    <View style={{ width, gap: 6 }}>
      <View style={{ paddingHorizontal: bleed ? PAGE_GUTTER : 0 }}>{head}</View>
      <RowSlot.Provider value={NO_ROW}>
        <SourceSlotContext.Provider value={slot}>
          <Card palette={palette} pad={pad} gap={gap} clip bleed={bleed} style={bleed ? { marginHorizontal: 0 } : undefined}>{children}</Card>
        </SourceSlotContext.Provider>
      </RowSlot.Provider>
      <View style={{ paddingHorizontal: bleed ? PAGE_GUTTER : 0 }}>
        <PictureRefs sources={[...(sources ?? []), ...Object.values(inner).flat()]} palette={palette} />
      </View>
    </View>
  );
}

const bookOf = (line: string) => line.split(' · ')[0];
const unnamed = (place: string, book: string) => (place.startsWith(`${book}، `) ? place.slice(book.length + 2)
  : /^ [٠-٩]/.test(place.slice(book.length)) && place.startsWith(book) ? `رقم${place.slice(book.length)}`
  : /^[٠-٩، ]+$/.test(place) ? `ص ${place}` : place);
const lineOf = (book: Source) => [book.line, ...(book.places ?? []).map(place => unnamed(place, bookOf(book.line)))].join('، ');

function citedBooks(sources: Source[]): Source[] {
  const merged = mergeSources(sources);
  const placed = new Set(merged.filter(book => book.places?.length).map(book => bookOf(book.line)));
  const dropped = merged.filter(book => !book.places?.length && placed.has(bookOf(book.line)));
  return merged.filter(book => !dropped.includes(book)).map(book => {
    const more = dropped.filter(other => bookOf(other.line) === bookOf(book.line)).flatMap(other => other.editions ?? []);
    return more.length ? { ...book, editions: [...new Set([...(book.editions ?? []), ...more])] } : book;
  });
}

export const refLines = (sources: Source[]) => citedBooks(sources).map(lineOf);

export function CopyRefs({ sources }: { sources: Source[] }) {
  useCopied(() => ({ kind: 'refs', lines: refLines(sources) }));
  return null;
}

export function PictureRefs({ sources, palette }: { sources: Source[]; palette: Palette }) {
  const books = citedBooks(sources);
  const printing = (edition: string, book: string) => unnamed(edition, book).split(/\. (?=النص|الفقرة|المادة)|؛ (?=من نسخة)/)[0];
  if (!books.length) return null;
  return (
    <View style={{ gap: 6, paddingHorizontal: 8 }}>
      <CopyRefs sources={sources} />
      {books.map(book => (
        <View key={book.line} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
          <BookMarked size={14} color={palette.muted} style={{ marginTop: 3 }} />
          <View style={{ flex: 1, gap: 1 }}>
            <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 21, textAlign: 'right' }}>
              {lineOf(book)}
            </Text>
            {[...new Set((book.editions ?? []).map(edition => printing(edition, bookOf(book.line))))].map(edition => (
              <Text key={edition} style={{ color: palette.muted, fontSize: 11, lineHeight: 18, textAlign: 'right' }}>{edition}</Text>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

type Shared = { head?: React.ReactNode; sources?: Source[]; palette: Palette; pad?: React.ComponentProps<typeof Card>['pad']; gap?: number; bleed?: boolean; onVideo?: () => void;
  children: React.ReactNode | ((inner: number) => React.ReactNode) };

function shareAsPicture({ head, sources, palette, pad, gap, bleed = false, onVideo, children }: Shared) {
  const side = typeof pad === 'number' ? pad : Array.isArray(pad) ? pad[1] : 0;
  shareCard({ palette, bleed, onVideo, content: width => (
    <CardPicture head={head} sources={sources} width={width} palette={palette} pad={pad} gap={gap} bleed={bleed}>{typeof children === 'function' ? children(width - 2 * side) : children}</CardPicture>
  ) });
}

export default function CardShare({ label = 'شارك البطاقة', ...shared }: Shared & { label?: string }) {
  return <IconButton name="شارك" Icon={Send} label={label} onPress={() => shareAsPicture(shared)} />;
}

export function SharedCard({ shareHead, shareLabel, saves, row, children, ...card }: React.ComponentProps<typeof CardWithRow> & {
  shareHead?: React.ReactNode; shareLabel?: string; saves?: Saves }) {
  const inside = useInsideCard();
  const quiet = useContext(NoShare);
  const share = !inside && !quiet && !card.bare && <CardShare label={shareLabel} head={shareHead} sources={card.source} palette={card.palette}
    pad={card.pad ?? CARD_PAD} gap={card.gap}>{children}</CardShare>;
  const save = !inside && !quiet && saves && <SaveButton saves={saves} />;
  return <CardWithRow {...card} row={row || share || save ? <>{row}{save}{share}</> : undefined}>{children}</CardWithRow>;
}

export function PassageShare(props: React.ComponentProps<typeof CardShare>) {
  const inside = useInsideCard();
  const quiet = useContext(NoShare);
  return inside || quiet ? null : <CardShare pad={CARD_PAD} {...props} />;
}

export function PassageSave({ saves }: { saves: Saves }) {
  const inside = useInsideCard();
  const quiet = useContext(NoShare);
  return inside || quiet ? null : <SaveButton saves={saves} />;
}

export function PassageMenu({ label, shareLabel, saves, ...shared }: Shared & { label: string; shareLabel: string; saves: Saves }) {
  const inside = useInsideCard();
  const quiet = useContext(NoShare);
  const save = useSave(saves);
  return inside || quiet ? null : <MoreMenu label={label} items={[save, { Icon: Send, name: 'شارك', label: shareLabel, onPress: () => shareAsPicture({ pad: CARD_PAD, ...shared }) }]} />;
}

export const NoShare = createContext(false);

export function ShareHead({ title, sub, palette }: { title: string; sub?: string; palette: Palette }) {
  return (
    <View style={{ gap: 2, paddingHorizontal: 8 }}>
      <Text style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
      {sub ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{sub}</Text> : null}
    </View>
  );
}

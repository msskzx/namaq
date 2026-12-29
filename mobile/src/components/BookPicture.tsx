import { View } from 'react-native';
import { bookOf } from '@shared/books';
import { paragraphAt, paragraphWords, printedPlace, splitParagraph, type BookEntry, type BookPage, type ReaderBookId, type Spot } from '@shared/bookReader';
import { placeNames, quranpediaPage } from '@shared/readerBooks';
import { listedEdition } from '@shared/quiz/sources';
import { shareCard, type ShareFlow } from '@/lib/shareImage';
import type { Palette } from '@/lib/theme';
import StandingBook from '@/ui/StandingBook';
import Preserved from '@/ui/Preserved';
import { CopyWords, NoCopy, useCopied } from '@/ui/copySlot';
import { ShareBrand } from './SharePages';

const SIZES = [24, 22, 20.5, 19, 16.8];
const LINE = 1.9;
const SPACE = { side: 34, top: 54, bottom: 18 };

function CopiedPlace({ line }: { line: string }) {
  useCopied(() => ({ kind: 'refs', lines: [line] }));
  return null;
}

type Passage = { id: ReaderBookId; entries: BookEntry[]; pages: BookPage[]; spot: Spot };

export const passageText = ({ id, entries, pages, spot }: Passage) => {
  const { at, end } = paragraphAt(id, entries, pages, spot);
  return entries[spot.entry].text.slice(at, end).trim().replaceAll('\n', ' ');
};
export const passageCite = ({ id, entries, pages, spot }: Passage) => [bookOf(id).title, ...placeNames(id, printedPlace(id, entries, pages, spot))].join('، ');

function passageFlow(shared: Passage, palette: Palette): ShareFlow {
  const { id, entries, pages, spot } = shared;
  const { text } = entries[spot.entry];
  const { at, end } = paragraphAt(id, entries, pages, spot);
  const ground = palette.scheme === 'dark' ? palette.paper : palette.paperDeep;
  const book = bookOf(id);
  const foot = <StandingBook title={book.title} by={book.by} edition={listedEdition('', quranpediaPage(id, 1, 1))} place={placeNames(id, printedPlace(id, entries, pages, spot))} palette={palette} />;
  return {
    sizes: SIZES, space: SPACE, foot,
    copied: <><CopyWords>{passageText(shared)}</CopyWords><CopiedPlace line={passageCite(shared)} /></>,
    words: (piece, of, size) => {
      const part = splitParagraph(text, at, end, of)[piece];
      if (!part) return null;
      const { words, open } = paragraphWords(id, entries, spot.entry, part.at, part.at + text.slice(part.at, part.end).trimEnd().length);
      return <Preserved passage={words} quranOpen={open} quran={palette.quote} selectable={false} cut={part.end < end} style={{ color: palette.ink, fontSize: size, lineHeight: size * LINE, textAlign: 'right', writingDirection: 'rtl' }} />;
    },
    picture: words => (
      <View style={{ flex: 1, backgroundColor: ground, direction: 'rtl' }}>
        <View style={{ position: 'absolute', top: 14, left: 22 }}><ShareBrand small palette={palette} /></View>
        <View style={{ flex: 1, justifyContent: 'center', paddingTop: SPACE.top, paddingBottom: SPACE.bottom, paddingHorizontal: SPACE.side }}><NoCopy>{words}</NoCopy></View>
        {foot}
      </View>
    ),
  };
}

export const sharePassage = (shared: Passage, palette: Palette) =>
  shareCard({ content: () => null, paged: () => ({ head: null, blocks: [], flow: passageFlow(shared, palette) }) });

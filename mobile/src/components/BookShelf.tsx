import { View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { Download, Eye, EyeOff, RotateCw, Trash2 } from 'lucide-react-native';
import { BOOK_KINDS, optInBook, type Book } from '@shared/books';
import { isReaderBook } from '@shared/readerBooks';
import { Text } from '@/ui/Text';
import FasilaIcon from '@/components/FasilaIcon';
import { size } from '@/components/Books';
import { addBook, bookState, removeBook, type BookState } from '@/lib/books';
import { goTo } from '@/lib/ways';
import { type Palette } from '@/lib/theme';
import Card, { CARD_PAD } from '@/ui/Card';
import IconButton, { NAMED_HEIGHT } from '@/ui/IconButton';
import LoadingDots from '@/ui/LoadingDots';

export const TUHFA = { id: 'tuhfa', kind: 'التجويد', title: 'تحفة الأطفال', by: 'سليمان الجمزوري' } as const;
export const kindTitle = (book: Book) => BOOK_KINDS.find(kind => kind.kind === book.kind)?.title ?? '';

export function BookCard({ book, palette, editing, fasila, width }: { book: Book; palette: Palette; editing: boolean; fasila: string | null; width?: number }) {
  const state = bookState(book.id);
  const reads = isReaderBook(book.id);
  const open = book.kind === 'hadith' ? () => goTo({ pathname: '/hadith-book', params: { book: book.id } })
    : book.kind === 'lexicon' && state === 'on' ? () => goTo('/lexicon')
    : reads && state === 'on' ? () => goTo({ pathname: '/book', params: { id: book.id } }) : undefined;
  const foot = state === 'failed' ? { text: 'تعذّر التنزيل', accent: true }
    : fasila && state === 'on' && !editing ? { text: `فاصلتك: ${fasila}`, accent: true, fasila: true }
    : book.kind === 'hadith' && state === 'on' && !editing ? { text: 'يُقرأ من تبويب الحديث', accent: false }
    : !reads && book.kind !== 'lexicon' && state === 'on' && !editing ? { text: 'يُقرأ من أزرار الآية', accent: false }
    : state === 'off' && (!book.builtIn || optInBook(book.id)) ? { text: size(book), accent: false }
    : editing ? { text: book.builtIn ? (state === 'off' ? 'مخفي' : 'مع التطبيق') : 'على هاتفك', accent: false }
    : null;
  const shown = editing || state === 'downloading' || state === 'failed' || (state === 'off' && (!book.builtIn || optInBook(book.id)));
  return (
    <Shelf palette={palette} label={book.title} onPress={editing ? undefined : open} kind={kindTitle(book)} title={book.title} by={book.by}
      faded={state === 'off' && book.builtIn} foot={foot} width={width}
      action={shown ? <Action book={book} state={state} editing={editing} palette={palette} /> : undefined} />
  );
}

function Action({ book, state, editing }: { book: Book; state: BookState; editing: boolean; palette: Palette }) {
  if (state === 'downloading') return <View style={{ width: 44, height: NAMED_HEIGHT, alignItems: 'center', justifyContent: 'center' }}><LoadingDots label={`ينزل ${book.title}`} /></View>;
  const on = state === 'on';
  if (on && !editing) return null;
  if (state === 'failed' && editing) return <IconButton Icon={Trash2} name="احذف" label={`احذف ${book.title}`} onPress={() => removeBook(book.id)} />;
  if (state === 'off' && book.builtIn && !optInBook(book.id) && !editing) return null;
  const [Icon, name, press] = on
    ? book.builtIn ? [EyeOff, 'أخفِ', () => removeBook(book.id)] as const : [Trash2, 'احذف', () => removeBook(book.id)] as const
    : book.builtIn ? [Eye, 'أظهر', () => addBook(book.id)] as const
    : [state === 'failed' ? RotateCw : Download, state === 'failed' ? 'أعد' : 'نزّل', () => addBook(book.id)] as const;
  return <IconButton Icon={Icon} name={name} label={`${state === 'failed' && !on ? 'أعد تنزيل' : name} ${book.title}`} onPress={press} tone={on ? 'muted' : 'ink'} />;
}

const BOOK_SHAPE = 1.2;
const ACTION = 44;
const SHELF_GAP = 12;
const PHONE_SHELF = 200;

type Foot = { text: string; accent: boolean; fasila?: boolean } | null;

export function Shelf({ palette, label, onPress, kind, title, by, foot = null, action, faded = false, width }: { palette: Palette; label: string; onPress?: () => void;
  kind: string; title: string; by: string; foot?: Foot; action?: React.ReactNode; faded?: boolean; width?: number }) {
  const room = usePageWidth() - 32;
  const across = Math.max(2, Math.floor((room + SHELF_GAP) / (PHONE_SHELF + SHELF_GAP)));
  const shelf = (room - SHELF_GAP * (across - 1)) / across;
  const side = width ?? shelf;
  return (
    <View style={{ width: side }}>
      <Card palette={palette} gap={8} faded={faded} onPress={onPress} accessibilityRole={onPress ? 'link' : undefined} accessibilityLabel={onPress ? label : undefined}
        style={{ width: side, minHeight: Math.round(side * BOOK_SHAPE), justifyContent: 'space-between' }}>
        <View style={{ gap: 4 }}>
          <Text style={{ color: palette.ink, fontSize: 13, textAlign: 'right' }}>{kind}</Text>
          <Text numberOfLines={3} style={{ color: palette.ink, fontSize: 18, lineHeight: 28, textAlign: 'right' }}>{title}</Text>
          <Text numberOfLines={2} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{by}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingEnd: action ? ACTION + 6 : 0 }}>
          {foot?.fasila && <FasilaIcon size={15} color={palette.accent} />}
          <Text style={{ flex: 1, color: foot?.accent ? palette.ink : palette.muted, fontSize: 13, textAlign: 'right' }}>{foot?.text ?? ''}</Text>
        </View>
      </Card>
      {action ? <View style={{ position: 'absolute', end: CARD_PAD, bottom: CARD_PAD }}>{action}</View> : null}
    </View>
  );
}

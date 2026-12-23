import { View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { Download, Eye, EyeOff, RotateCw, Trash2, type LucideProps } from 'lucide-react-native';
import { BOOK_KINDS, alwaysShown, type Book } from '@shared/books';
import { BOOK_COVERS } from '@shared/covers';
import { isReaderBook } from '@shared/readerBooks';
import { Text } from '@/ui/Text';
import FasilaIcon from '@/components/FasilaIcon';
import { size } from '@/components/Books';
import { addBook, bookState, removeBook, type BookState } from '@/lib/books';
import { goTo } from '@/lib/ways';
import { COVER_ART, type Palette } from '@/lib/theme';
import { MIN_TAP } from '@/ui/tapSize';
import Cover from '@/ui/Cover';
import IconButton from '@/ui/IconButton';
import LoadingDots from '@/ui/LoadingDots';

export const TUHFA = { id: 'tuhfa', kind: 'التجويد', title: 'تحفة الأطفال', by: 'سليمان الجمزوري' } as const;
export const kindTitle = (book: Book) => BOOK_KINDS.find(kind => kind.kind === book.kind)?.title ?? '';

type Leather = keyof typeof COVER_ART.leather;
type Icon = (props: LucideProps) => React.ReactNode;
type Foot = { text: string; fasila?: boolean; action?: { Icon: Icon; label: string; onPress: () => void } } | null;

function footOf(book: Book, state: BookState, editing: boolean, fasila: string | null): Foot {
  const add = (name: string, Icon: Icon, text: string): Foot => ({ text, action: { Icon, label: `${name} ${book.title}`, onPress: () => addBook(book.id) } });
  const drop = (name: string, Icon: Icon): Foot => ({ text: name, action: { Icon, label: `${name} ${book.title}`, onPress: () => removeBook(book.id) } });
  if (state === 'failed') return editing ? drop('احذف', Trash2) : add('أعد تنزيل', RotateCw, 'تعذّر، أعد');
  if (editing) {
    if (alwaysShown(book.id)) return { text: 'مع التطبيق' };
    if (state === 'on') return book.builtIn ? drop('أخفِ', EyeOff) : drop('احذف', Trash2);
    return book.builtIn ? add('أظهر', Eye, 'أظهر') : add('نزّل', Download, size(book));
  }
  if (state === 'off') return book.builtIn ? null : add('نزّل', Download, size(book));
  if (fasila) return { text: fasila, fasila: true };
  return book.id === 'irab-words' ? { text: 'اضغط مطوّلًا على كلمة في المصحف' } : null;
}

export function BookCard({ book, palette, editing, fasila, width }: { book: Book; palette: Palette; editing: boolean; fasila: string | null; width?: number }) {
  const state = bookState(book.id);
  const open = book.kind === 'hadith' ? () => goTo({ pathname: '/hadith-book', params: { book: book.id } })
    : book.kind === 'lexicon' && state === 'on' ? () => goTo('/lexicon')
    : book.kind === 'gharib' && state === 'on' ? () => goTo('/words')
    : isReaderBook(book.id) && state === 'on' ? () => goTo({ pathname: '/book', params: { id: book.id } }) : undefined;
  return (
    <Shelf palette={palette} label={book.title} onPress={editing ? undefined : open} leather={book.kind} cover={BOOK_COVERS[book.id]} by={book.by}
      faded={state === 'off' && book.builtIn} foot={footOf(book, state, editing, fasila)} loading={state === 'downloading'} width={width} />
  );
}

const SHELF_GAP = 12;
const ROW = 3;
const WIDE_COVER = 150;

function ShelfFoot({ foot, palette }: { foot: NonNullable<Foot>; palette: Palette }) {
  const { text, fasila, action } = foot;
  if (action) return <IconButton Icon={action.Icon} name={text} label={action.label} onPress={action.onPress} size="small" tone="ink" />;
  return (
    <View accessible accessibilityLabel={fasila ? `فاصلتك: ${text}` : text} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 4 }}>
      {fasila ? <FasilaIcon size={15} color={palette.accent} /> : null}
      <Text numberOfLines={2} style={{ flexShrink: 1, color: fasila ? palette.ink : palette.muted, fontSize: 13, lineHeight: 20, textAlign: 'right' }}>{text}</Text>
    </View>
  );
}

export function Shelf({ palette, label, onPress, leather, cover, by, foot = null, loading = false, faded = false, width }: { palette: Palette; label: string; onPress?: () => void;
  leather: Leather; cover: readonly string[]; by: string; foot?: Foot; loading?: boolean; faded?: boolean; width?: number }) {
  const room = usePageWidth() - 32;
  const across = Math.max(ROW, Math.floor((room + SHELF_GAP) / (WIDE_COVER + SHELF_GAP)));
  const side = width ?? Math.floor((room - SHELF_GAP * (across - 1)) / across);
  return (
    <View style={{ width: side, direction: 'rtl' }}>
      <Cover label={label} onPress={onPress} lines={cover} under={by.replace(')', '').split(' (')} color={COVER_ART.leather[leather]} width={side} faded={faded} />
      {loading || foot ? <View style={{ minHeight: MIN_TAP, justifyContent: 'center', alignItems: 'flex-start' }}>
        {loading ? <LoadingDots label={`ينزل ${label}`} /> : foot ? <ShelfFoot foot={foot} palette={palette} /> : null}
      </View> : null}
    </View>
  );
}

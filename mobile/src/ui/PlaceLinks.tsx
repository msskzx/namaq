import { useLocalSearchParams, useSegments } from 'expo-router';
import { ArrowLeft, Download, Eye, RotateCw } from 'lucide-react-native';
import { View } from 'react-native';
import { bookOf, megabytesOf } from '@shared/books';
import { siteOf, type InBook } from '@shared/inApp';
import { num } from '@shared/quran/arabicNumber';
import { addBook, bookProgress, bookState, useBooks } from '@/lib/books';
import { useLinked } from '@/lib/linksOff';
import type { Palette } from '@/lib/theme';
import { fortyWay, goTo, openBookPage, sahihWay, type Way } from '@/lib/ways';
import ExternalLink from '@/ui/ExternalLink';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';

const TALL = 44;

const onPhone = (read: InBook) => read.book === 'forty' || bookState(read.book) === 'on';

const wayOf = (read: InBook): Way => {
  if ('printed' in read) return { pathname: '/book', params: { id: read.book, printed: read.printed } };
  if ('ayah' in read) return { pathname: '/book', params: { id: read.book, ayah: read.ayah } };
  if (read.book === 'mukhtar') return { pathname: '/lexicon-entry', params: { at: String(read.at) } };
  return read.book === 'forty' ? fortyWay(read.n) : sahihWay(read.book, read.n);
};

function useStandsAt(way: Way | undefined) {
  const params = useLocalSearchParams();
  const leaf = `/${(useSegments() as string[]).at(-1) ?? ''}`;
  return !!way && way.pathname === leaf && Object.entries(way.params).every(([key, value]) => params[key] === value);
}

export default function PlaceLinks({ url, read, place = '', onClose, palette }: { url: string; read?: InBook; place?: string; onClose?: () => void; palette: Palette }) {
  useBooks();
  const linked = useLinked();
  const way = read && onPhone(read) ? wayOf(read) : undefined;
  const here = useStandsAt(way);
  if (!linked) return null;
  const inApp = way && !here ? way : undefined;
  const open = () => {
    onClose?.();
    if (read && 'printed' in read) openBookPage(read.book, read.printed, { words: read.words });
    else if (inApp) goTo(inApp);
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 24 }}>
      {inApp && (
        <Tap onPress={open} accessibilityRole="link" accessibilityLabel={['في التطبيق', place].filter(Boolean).join('، ')}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: TALL, minWidth: TALL, opacity: pressed ? 0.6 : 1 })}>
          <Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>في التطبيق</Text>
          <ArrowLeft size={18} color={palette.ink} />
        </Tap>
      )}
      <View style={{ minHeight: TALL, justifyContent: 'center' }}>
        <ExternalLink url={url} color={inApp ? palette.muted : palette.ink} size={inApp ? 13 : 15} accessibilityLabel={['مرجع خارجي', place, siteOf(url)].filter(Boolean).join('، ')}>مرجع خارجي</ExternalLink>
      </View>
    </View>
  );
}

export function BookToGet({ read, palette }: { read: InBook; palette: Palette }) {
  useBooks();
  const linked = useLinked();
  if (!linked || read.book === 'forty') return null;
  const state = bookState(read.book);
  if (state === 'on') return null;
  const book = bookOf(read.book);
  if (state === 'downloading') {
    const share = bookProgress(book.id) ?? 0;
    return (
      <View accessible accessibilityRole="progressbar" accessibilityLabel={`يُنزَّل ${book.title}`} accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100) }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TALL }}>
        <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`يُنزَّل الكتاب، ${num(Math.round(share * 100))}٪`}</Text>
        <View style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: palette.rule, flexDirection: 'row' }}>
          <View style={{ width: `${share * 100}%`, borderRadius: 2, backgroundColor: palette.accent }} />
        </View>
      </View>
    );
  }
  const [Icon, says] = state === 'failed' ? [RotateCw, 'تعذّر التنزيل، أعد المحاولة'] as const
    : book.builtIn ? [Eye, 'أظهر الكتاب في التطبيق'] as const : [Download, `نزّل الكتاب، ${megabytesOf(book)}`] as const;
  return (
    <Tap onPress={() => { void addBook(book.id); }} accessibilityRole="button" accessibilityLabel={`${says}، ${book.title}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, minHeight: TALL, opacity: pressed ? 0.6 : 1 })}>
      <Icon size={16} color={state === 'failed' ? palette.miss : palette.muted} />
      <Text style={{ color: state === 'failed' ? palette.miss : palette.muted, fontSize: 13, textAlign: 'right' }}>{says}</Text>
    </Tap>
  );
}

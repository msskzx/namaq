import { useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Check, Pencil } from 'lucide-react-native';
import { APP_BOOKS } from '@shared/books';
import { BOOK_COVERS } from '@shared/covers';
import { holdsTerms } from '@shared/quran/searchAll';
import Empty from '@/ui/Empty';
import { isReaderBook, pageName } from '@shared/readerBooks';
import { readFasilas, serverFasilas, subscribeFasilas } from '@shared/readingMarks';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { bookState, useBooks } from '@/lib/books';
import { useShrinkOnScroll } from '@/lib/chrome';
import { goTo } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import IconButton from '@/ui/IconButton';
import { BookCard, Shelf, TUHFA, kindTitle } from '@/components/BookShelf';

export default function LibraryScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const [editing, setEditing] = useState(false);
  useBooks();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const fasilas = useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas);
  const [query, setQuery] = useState('');
  const held = (book: { title: string; by: string; kind: string }) => !query.trim() || holdsTerms(`${book.title} ${book.by} ${book.kind}`, query);
  const shown = APP_BOOKS.filter(book => (editing || !(book.builtIn && bookState(book.id) === 'off')) && held({ ...book, kind: kindTitle(book) }));
  const tuhfa = held(TUHFA);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في المكتبة', label: 'ابحث في المكتبة' }}>
        <IconButton name={editing ? 'تم' : 'عدّل'} Icon={editing ? Check : Pencil} label={editing ? 'تم' : 'تعديل الكتب'} onPress={() => setEditing(!editing)} on={editing} />
      </TopBar>
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {shown.map(book => {
          const fasila = isReaderBook(book.id) ? fasilas[book.id] : undefined;
          return <BookCard key={book.id} book={book} palette={palette} editing={editing} fasila={fasila && isReaderBook(book.id) ? pageName(book.id, fasila.part, fasila.page) : null} />;
        })}
        {!shown.length && !tuhfa && <View style={{ flexBasis: '100%' }}><Empty text="لا كتاب بهذا الاسم" palette={palette} /></View>}
        {tuhfa && <Shelf palette={palette} label={TUHFA.title} onPress={editing ? undefined : () => goTo('/tuhfa')} leather="tajwid" cover={BOOK_COVERS.tuhfa} by={TUHFA.by} />}
      </ScrollView>
    </View>
  );
}

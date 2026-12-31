import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Check, Pencil } from 'lucide-react-native';
import { booksNamed } from '@/lib/bookSearch';
import { BOOK_COVERS } from '@shared/covers';
import Empty from '@/ui/Empty';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { bookState, useBooks } from '@/lib/books';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useShrinkOnScroll } from '@/lib/chrome';
import { goTo } from '@/lib/ways';
import { usePalette } from '@/lib/theme';
import IconButton from '@/ui/IconButton';
import { BookCard, Shelf, TUHFA } from '@/components/BookShelf';

export default function LibraryScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { find, edit, asked } = useLocalSearchParams<{ find?: string; edit?: string; asked?: string }>();
  const [editing, setEditing] = useState(edit === '1');
  useBooks();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [query, setQuery] = useState(find ?? '');
  useAdjustOn([find, edit, asked], () => {
    if (find) { setQuery(find); setEditing(edit === '1'); }
  });
  const found = booksNamed(query, editing);
  const shown = found.filter(book => book.id !== 'tuhfa').filter(book => editing || !book.builtIn || bookState(book.id) !== 'off');
  const tuhfa = found.includes(TUHFA);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في المكتبة', label: 'ابحث في المكتبة' }}>
        <IconButton name={editing ? 'تم' : 'عدّل'} Icon={editing ? Check : Pencil} label={editing ? 'تم' : 'تعديل الكتب'} onPress={() => setEditing(!editing)} on={editing} />
      </TopBar>
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {shown.map(book => <BookCard key={book.id} book={book} palette={palette} editing={editing} />)}
        {!shown.length && !tuhfa && <View style={{ flexBasis: '100%' }}><Empty text="لا كتاب بهذا الاسم" palette={palette} /></View>}
        {tuhfa && <Shelf palette={palette} label={TUHFA.title} onPress={editing ? undefined : () => goTo('/tuhfa')} leather="tajwid" cover={BOOK_COVERS.tuhfa} by={TUHFA.by} />}
      </ScrollView>
    </View>
  );
}

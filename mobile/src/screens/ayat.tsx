import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, View } from 'react-native';
import { SURAHS, type SurahRow } from '@shared/quran/ayatList';
import { onlyWaits } from '@shared/search/words';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import { ayatFound } from '@/lib/ayahSearch';
import { useSearch } from '@/lib/hooks/useSearch';
import { AyahListRow, SurahListRow } from '@/components/AyahListRow';

type Row = { kind: 'surah'; surah: SurahRow } | { kind: 'ayah'; key: string };

const openSurah = (surah: number) => goTo({ pathname: '/ayat-surah', params: { surah: String(surah) } });

export default function AyatScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const list = useRef<ComponentRef<typeof FlatList<Row>>>(null);
  const top = useRef(0);
  const [query, setQuery] = useState('');
  const { found } = useSearch(query, ayatFound);
  const rows = useMemo<Row[]>(() => {
    if (!found) return SURAHS.map(surah => ({ kind: 'surah', surah }));
    return [...found.surahs.map(surah => ({ kind: 'surah' as const, surah })), ...found.ayat.map(key => ({ kind: 'ayah' as const, key }))];
  }, [found]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الآيات', label: 'ابحث عن سورة أو آية' }} />
      <FlatList ref={list} data={rows} keyExtractor={row => (row.kind === 'surah' ? `s${row.surah.number}` : row.key)} initialNumToRender={16} windowSize={7}
        onScroll={event => { top.current = event.nativeEvent.contentOffset.y; shrink(event); }} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: topSpace, paddingBottom: bottom }}
        ListEmptyComponent={onlyWaits(query) ? undefined : <Empty text="لا توجد نتيجة مطابقة." palette={palette} />}
        renderItem={({ item }) => (item.kind === 'surah'
          ? <SurahListRow surah={item.surah} onOpen={() => openSurah(item.surah.number)} palette={palette} />
          : <AyahListRow ayahKey={item.key} named palette={palette} />)} />
    </View>
  );
}

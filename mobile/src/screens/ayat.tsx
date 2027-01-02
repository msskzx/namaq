import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, View } from 'react-native';
import { SURAHS, type SurahRow } from '@shared/quran/ayatList';
import { onlyWaits } from '@shared/search/words';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { PAGE_GUTTER } from '@/lib/theme';
import { goTo } from '@/lib/ways';
import { ayatFound } from '@/lib/ayahSearch';
import { useSearch } from '@/lib/hooks/useSearch';
import { AyahListRow, SurahListRow } from '@/components/AyahListRow';
import { GuideDot } from '@/components/HubGuide';
import { SECTION_LINE } from '@/lib/sectionLines';

type Row = { kind: 'surah'; surah: SurahRow } | { kind: 'ayah'; key: string };

const openSurah = (surah: number) => goTo({ pathname: '/ayat-surah', params: { surah: String(surah) } });

export default function AyatScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('ayat');
  const bottom = useTabBarSpace();
  const list = useRef<ComponentRef<typeof FlatList<Row>>>(null);
  const top = useRef(0);
  const [query, setQuery] = useState('');
  const { found } = useSearch(query, ayatFound);
  const rows = useMemo<Row[]>(() => {
    if (!found) return SURAHS.map(surah => ({ kind: 'surah', surah }));
    return [...found.surahs.map(surah => ({ kind: 'surah' as const, surah })), ...found.ayat.map(key => ({ kind: 'ayah' as const, key }))];
  }, [found]);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الآيات', label: 'ابحث عن سورة أو آية' }} />
      <FlatList ref={list} data={rows} keyExtractor={row => (row.kind === 'surah' ? `s${row.surah.number}` : row.key)} initialNumToRender={16} windowSize={7}
        onScroll={event => { top.current = event.nativeEvent.contentOffset.y; shrink(event); }} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingBottom: bottom }}
        ListHeaderComponent={<View style={{ paddingHorizontal: PAGE_GUTTER }}><PageHead art="ayat" title="الآيات" line={SECTION_LINE.ayat} palette={palette} /></View>}
        ListEmptyComponent={onlyWaits(query) ? undefined : <Empty text="لا توجد نتيجة مطابقة." palette={palette} />}
        renderItem={({ item, index }) => (item.kind === 'surah'
          ? <View><SurahListRow surah={item.surah} onOpen={() => openSurah(item.surah.number)} palette={palette} />{index === 0 && <GuideDot step="ayah" />}</View>
          : <AyahListRow ayahKey={item.key} named palette={palette} />)} />
    </PicturePage>
  );
}

import { useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '@/ui/Text';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import Chip from '@/ui/Chip';
import Button from '@/ui/Button';
import { ChevronUp, List } from 'lucide-react-native';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { READERS, RIWAYAT, type ReaderId } from '@shared/quran/qiraat';
import { filterName, filterRawis, qiraatPlaces, riwayatOf, surahPlaceCounts, type QiraatFilter } from '@shared/quran/qiraatPlaces';
import { surahName } from '@shared/quran/surahNames';
import SurahPickSheet from '@/components/SurahPickSheet';
import IconButton from '@/ui/IconButton';
import QiraatPlace from '@/components/QiraatPlace';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';

type Row = { kind: 'surah'; surah: number } | { kind: 'place'; key: string; words: number[] };

export default function QiraatScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('qiraat');
  const bottom = useTabBarSpace();
  const list = useRef<FlatList<Row>>(null);
  const { ayah, at } = useLocalSearchParams<{ ayah?: string; at?: string }>();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<QiraatFilter>({});
  const [picking, setPicking] = useState(false);
  const surahs = useMemo(() => qiraatPlaces(filter, query), [filter, query]);
  const rows = useMemo(() => surahs.flatMap((surah): Row[] => [
    { kind: 'surah', surah: surah.surah }, ...surah.places.map(place => ({ kind: 'place' as const, ...place })),
  ]), [surahs]);
  const counts = useMemo(() => surahPlaceCounts(surahs), [surahs]);
  const mark = filterRawis(filter);
  const reader = (id: ReaderId | undefined) => { setFrom(undefined); setFilter(id ? { reader: id } : {}); };
  const [from, setFrom] = useState<string | undefined>(ayah);
  useAdjustOn([ayah, at], () => {
    if (!ayah) return;
    setFilter({});
    setQuery('');
    setFrom(ayah);
  });
  useOnChange([ayah, at], () => { if (ayah) list.current?.scrollToOffset({ offset: 0, animated: false }); });
  const goToSurah = (surah: number) => {
    setPicking(false);
    setFrom(surahs.find(each => each.surah === surah)!.places[0].key);
    list.current?.scrollToOffset({ offset: 0, animated: false });
  };
  const start = from ? rows.findIndex(row => row.kind === 'place' && row.key === from) : -1;
  const shown = start > 0 ? rows.slice(rows[start - 1].kind === 'surah' ? start - 1 : start) : rows;
  const head = (
    <View style={{ gap: 10, paddingBottom: 4 }}>
      <PageHead art="qiraat" title="القراءات" palette={palette} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="tablist">
        <Chip role="tab" label="الكل" on={!filter.reader} onPress={() => reader(undefined)} palette={palette} />
        {READERS.map(r => <Chip key={r.id} role="tab" label={r.name} on={filter.reader === r.id} onPress={() => reader(r.id)} palette={palette} />)}
      </View>
      {filter.reader && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="tablist">
          <Chip role="tab" label={READERS.find(r => r.id === filter.reader)!.name} on={!filter.riwaya} onPress={() => { setFrom(undefined); setFilter({ reader: filter.reader }); }} palette={palette} />
          {riwayatOf(filter.reader).map(n => (
            <Chip key={n} role="tab" label={RIWAYAT[n - 1].name} on={filter.riwaya === n} onPress={() => { setFrom(undefined); setFilter({ reader: filter.reader, riwaya: n }); }} palette={palette} />
          ))}
        </View>
      )}
      {filter.reader && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`المواضع التي يقرأ فيها ${filterName(filter)} بغير قراءة حفص`}</Text>}
      {shown !== rows && <Button label="المواضع قبلها" Icon={ChevronUp} onPress={() => setFrom(undefined)} />}
    </View>
  );
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: text => { setFrom(undefined); setQuery(text); }, placeholder: 'ابحث في القراءات', label: 'ابحث عن كلمة أو سورة' }}>
        <IconButton name="الفهرس" Icon={List} label="فهرس القراءات بالسور" onPress={() => setPicking(true)} size="bar" />
      </TopBar>
      <FlatList ref={list} data={shown} onScroll={shrink} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
        keyExtractor={row => (row.kind === 'surah' ? `s${row.surah}` : row.key)}
        contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 10 }}
        ListHeaderComponent={head}
        ListEmptyComponent={<Empty text="لا موضع بهذه الكلمة. جرّب كلمة أقصر." palette={palette} />}
        renderItem={({ item }) => (item.kind === 'surah'
          ? <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 6 }}>{surahName(item.surah)}</Text>
          : <QiraatPlace ayah={item.key} words={item.words} mark={mark} palette={palette} />)} />
      <SurahPickSheet open={picking} counts={counts} picked={from ? Number(from.split(':')[0]) : undefined} onPick={goToSurah} onClose={() => setPicking(false)} palette={palette} />
    </PicturePage>
  );
}

import { useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '@/ui/Text';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import SectionBar from '@/ui/SectionBar';
import Button from '@/ui/Button';
import { ChevronUp, List } from 'lucide-react-native';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { READERS, RIWAYAT, type ReaderId } from '@shared/quran/qiraat';
import { filterName, filterRawis, qiraatPlaces, riwayatOf, surahPlaceCounts, type QiraatFilter } from '@shared/quran/qiraatPlaces';
import SurahPickSheet from '@/components/SurahPickSheet';
import { GuideDot } from '@/components/HubGuide';
import { finishStep } from '@/lib/guides';
import IconButton from '@/ui/IconButton';
import QiraatPlace from '@/components/QiraatPlace';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { SECTION_LINE } from '@/lib/sectionLines';

const ALL = 'الكل';

export default function QiraatScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('qiraat');
  const bottom = useTabBarSpace();
  const { ayah, at } = useLocalSearchParams<{ ayah?: string; at?: string }>();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<QiraatFilter>({});
  const [picking, setPicking] = useState(false);
  const surahs = useMemo(() => qiraatPlaces(filter, query), [filter, query]);
  const rows = useMemo(() => surahs.flatMap(surah => surah.places), [surahs]);
  const list = useRef<FlatList<(typeof rows)[number]>>(null);
  const counts = useMemo(() => surahPlaceCounts(surahs), [surahs]);
  const mark = filterRawis(filter);
  const reader = (id: ReaderId | undefined) => { setFrom(undefined); setFilter(id ? { reader: id } : {}); if (id) finishStep('qiraat'); };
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
  const start = from ? rows.findIndex(row => row.key === from) : -1;
  const shown = start > 0 ? rows.slice(start) : rows;
  const picked = READERS.find(r => r.id === filter.reader);
  const head = (
    <View style={{ gap: 10, paddingBottom: 4 }}>
      <PageHead art="qiraat" title="القراءات" line={SECTION_LINE.qiraat} palette={palette} />
      <View><SectionBar titles={[ALL, ...READERS.map(r => r.name)]} on={picked?.name ?? ALL} label="القراء" palette={palette}
        onPress={name => reader(READERS.find(r => r.name === name)?.id)} /><GuideDot step="qiraat" at="under" bubble /></View>
      {picked && (
        <SectionBar titles={[picked.name, ...riwayatOf(picked.id).map(n => RIWAYAT[n - 1].name)]} on={filter.riwaya ? RIWAYAT[filter.riwaya - 1].name : picked.name} label="الروايات" palette={palette}
          onPress={name => { setFrom(undefined); setFilter({ reader: picked.id, riwaya: riwayatOf(picked.id).find(n => RIWAYAT[n - 1].name === name) }); }} />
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
        keyExtractor={row => row.key} initialNumToRender={3} windowSize={5}
        contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 10 }}
        ListHeaderComponent={head}
        ListEmptyComponent={<Empty text="لا موضع بهذه الكلمة. جرّب كلمة أقصر." palette={palette} />}
        renderItem={({ item }) => <QiraatPlace ayah={item.key} words={item.words} mark={mark} palette={palette} />} />
      <SurahPickSheet open={picking} counts={counts} picked={from ? Number(from.split(':')[0]) : undefined} onPick={goToSurah} onClose={() => setPicking(false)} palette={palette} />
    </PicturePage>
  );
}

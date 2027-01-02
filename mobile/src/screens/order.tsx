import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { searchSurahs, westernDigits } from '@shared/quran/surahSearch';
import Empty from '@/ui/Empty';
import { ORDER_JUZ, orderInJuz, toggledJuz } from '@shared/quran/surahOrder';
import HelpSheet from '@/components/HelpSheet';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import SectionBar from '@/ui/SectionBar';
import { SurahSeam, orderSurahList } from '@/components/OrderSurah';
import type { OrderSurah } from '@shared/quran/surahOrder';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';

const PAGE_SIDE = 16;
const SURAH_GAP = 28;
const CHIPS_GAP = 10;

const Gap = () => <View style={{ height: SURAH_GAP }} />;

const ALL = 'الكل';
const juzName = (juz: number) => `الجزء ${num(juz)}`;

function surahsFound(juz: readonly number[], typed: string) {
  const inJuz = orderInJuz(orderSurahList(), juz);
  if (!typed) return inJuz;
  const number = Number(westernDigits(typed));
  return Number.isInteger(number) ? inJuz.filter(s => s.surah === number) : searchSurahs(inJuz.map(shown => ({ number: shown.surah, name: shown.name, shown })), typed).map(({ shown }) => shown);
}

// see docs/plans/quran-order-sources.md
export default function OrderScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('order');
  const bottom = useTabBarSpace();
  const scroll = useRef<ComponentRef<typeof FlatList<OrderSurah>>>(null);
  const asked = Number(useLocalSearchParams<{ juz?: string }>().juz);
  const opened = ORDER_JUZ.includes(asked) ? asked : null;
  const [juz, setJuz] = useState<readonly number[]>(opened ? [opened] : []);
  useAdjustOn([opened], () => { if (opened) setJuz([opened]); });
  const [help, setHelp] = useState(false);
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const shown = useMemo(() => surahsFound(juz, typed), [juz, typed]);
  const elsewhere = juz.length > 0 && shown.length === 0 && surahsFound([], typed).length > 0;
  const pick = (value: number | null) => { setJuz(value === null ? [] : toggledJuz(juz, value)); scroll.current?.scrollToOffset({ offset: 0, animated: false }); };
  const juzBar = (
    <View style={{ paddingTop: 4, paddingBottom: CHIPS_GAP }}>
      <SectionBar titles={[ALL, ...ORDER_JUZ.map(num)]} names={[ALL, ...ORDER_JUZ.map(juzName)]}
        words={[ALL, ...ORDER_JUZ.map(each => (juz.includes(each) ? juzName(each) : num(each)))]} on={juz.length ? juz.map(num) : [ALL]} label="الأجزاء" palette={palette} onPress={title => pick(ORDER_JUZ.find(each => num(each) === title) ?? null)} />
    </View>
  );

  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub help={() => setHelp(true)}
        search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في ترتيب السور', label: 'ابحث في ترتيب السور' }} />
      <FlatList ref={scroll} data={shown} keyExtractor={s => String(s.surah)} initialNumToRender={2} windowSize={5}
        renderItem={({ item }) => <SurahSeam s={item} palette={palette} />} ItemSeparatorComponent={Gap}
        ListHeaderComponent={<><PageHead art="order" title="ترتيب السور" palette={palette} />{juzBar}</>} ListEmptyComponent={<Empty text={elsewhere ? 'لا سورة بهذا الاسم في ما اخترت' : 'لا سورة بهذا الاسم'} palette={palette}
          next={elsewhere ? { label: 'ابحث في جميع الأجزاء', onPress: () => pick(null) } : undefined} />}
        onScroll={shrink} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: PAGE_SIDE, paddingBottom: bottom }} />
      <HelpSheet topic={help ? 'order' : null} onClose={() => setHelp(false)} palette={palette} />
    </PicturePage>
  );
}

import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { searchSurahs, westernDigits } from '@shared/quran/surahSearch';
import Empty from '@/ui/Empty';
import { ORDER_JUZ, orderInJuz, toggledJuz } from '@shared/quran/surahOrder';
import HelpSheet from '@/components/HelpSheet';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import Chip from '@/ui/Chip';
import { SurahSeam, orderSurahList } from '@/components/OrderSurah';
import type { OrderSurah } from '@shared/quran/surahOrder';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';

const PAGE_SIDE = 16;
const SURAH_GAP = 28;
const CHIPS_GAP = 10;

const Gap = () => <View style={{ height: SURAH_GAP }} />;

// see docs/plans/quran-order-sources.md
export default function OrderScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof FlatList<OrderSurah>>>(null);
  const asked = Number(useLocalSearchParams<{ juz?: string }>().juz);
  const opened = ORDER_JUZ.includes(asked) ? asked : null;
  const [juz, setJuz] = useState<readonly number[]>(opened ? [opened] : []);
  useAdjustOn([opened], () => { if (opened) setJuz([opened]); });
  const [help, setHelp] = useState(false);
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const shown = useMemo(() => {
    const inJuz = orderInJuz(orderSurahList(), juz);
    if (!typed) return inJuz;
    const number = Number(westernDigits(typed));
    return Number.isInteger(number) ? inJuz.filter(s => s.surah === number) : searchSurahs(inJuz.map(shown => ({ number: shown.surah, name: shown.name, shown })), typed).map(({ shown }) => shown);
  }, [juz, typed]);
  const pick = (value: number | null) => { setJuz(value === null ? [] : toggledJuz(juz, value)); scroll.current?.scrollToOffset({ offset: 0, animated: false }); };
  const chip = (label: string, value: number | null) => <Chip key={label} label={label} on={value === null ? !juz.length : juz.includes(value)} onPress={() => pick(value)} palette={palette} />;
  const juzChips = (
    <View style={{ direction: 'ltr', marginHorizontal: -PAGE_SIDE, marginBottom: CHIPS_GAP }}>
      <FlatList data={[null, ...ORDER_JUZ]} horizontal inverted showsHorizontalScrollIndicator={false} keyExtractor={value => String(value)}
        extraData={juz} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingHorizontal: PAGE_SIDE, paddingVertical: CHIPS_GAP, gap: 6 }}
        renderItem={({ item }) => chip(item === null ? 'الكل' : num(item), item)} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub help={() => setHelp(true)}
        search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في ترتيب السور', label: 'ابحث في ترتيب السور' }} />
      <FlatList ref={scroll} data={shown} keyExtractor={s => String(s.surah)} initialNumToRender={2} windowSize={5}
        renderItem={({ item }) => <SurahSeam s={item} palette={palette} />} ItemSeparatorComponent={Gap}
        ListHeaderComponent={juzChips} ListEmptyComponent={<Empty text="لا سورة بهذا الاسم في ما اخترت" palette={palette} />}
        onScroll={shrink} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: PAGE_SIDE, paddingTop: topSpace, paddingBottom: bottom }} />
      <HelpSheet topic={help ? 'order' : null} onClose={() => setHelp(false)} palette={palette} />
    </View>
  );
}

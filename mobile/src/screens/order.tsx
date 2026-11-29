import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, ScrollView, View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { holdsTerms } from '@shared/quran/searchAll';
import Empty from '@/ui/Empty';
import { ORDER_JUZ, orderInJuz, toggledJuz } from '@shared/quran/surahOrder';
import HelpSheet from '@/components/HelpSheet';
import TopBar from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabRetap } from '@/lib/tabRetap';
import { usePalette } from '@/lib/theme';
import Chip from '@/ui/Chip';
import { OrderList, orderSurahList } from '@/components/OrderSurah';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';

const PAGE_SIDE = 16;
const SURAH_GAP = 28;
const CHIPS_GAP = 10;

// see docs/plans/quran-order-sources.md
export default function OrderScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const top = useRef(0);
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
    const number = Number(typed.replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660)));
    return inJuz.filter(s => (Number.isInteger(number) ? s.surah === number : holdsTerms(s.name, typed)));
  }, [juz, typed]);
  useTabRetap('order', () => { if (top.current > 4) scroll.current?.scrollTo({ y: 0, animated: true }); else setJuz([]); });
  const pick = (value: number | null) => { setJuz(value === null ? [] : toggledJuz(juz, value)); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const chip = (label: string, value: number | null) => <Chip key={label} label={label} on={value === null ? !juz.length : juz.includes(value)} onPress={() => pick(value)} palette={palette} />;
  const juzChips = (
    <View style={{ direction: 'ltr', marginHorizontal: -PAGE_SIDE, marginBottom: CHIPS_GAP - SURAH_GAP }}>
      <FlatList data={[null, ...ORDER_JUZ]} horizontal inverted showsHorizontalScrollIndicator={false} keyExtractor={value => String(value)}
        extraData={juz} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ paddingHorizontal: PAGE_SIDE, paddingVertical: CHIPS_GAP, gap: 6 }}
        renderItem={({ item }) => chip(item === null ? 'الكل' : num(item), item)} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar hub hideOnScroll help={() => setHelp(true)}
        search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في ترتيب السور', label: 'ابحث في ترتيب السور' }} />
      <ScrollView ref={scroll} onScroll={event => { top.current = event.nativeEvent.contentOffset.y; shrink(event); }} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: PAGE_SIDE, paddingBottom: bottom, gap: SURAH_GAP }}>
        {juzChips}
        {!shown.length && <Empty text="لا سورة بهذا الاسم في ما اخترت" palette={palette} />}
        <OrderList shown={shown} palette={palette} />
      </ScrollView>
      <HelpSheet topic={help ? 'order' : null} onClose={() => setHelp(false)} palette={palette} />
    </View>
  );
}

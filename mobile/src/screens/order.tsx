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
import { SurahTie, orderSurahList } from '@/components/OrderSurah';
import type { OrderSurah } from '@shared/quran/surahOrder';
import { back } from '@/lib/ways';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';
import { SECTION_LINE } from '@/lib/sectionLines';

const PAGE_SIDE = 16;
const SURAH_GAP = 28;
const CHIPS_GAP = 10;

const Gap = () => <View style={{ height: SURAH_GAP }} />;

const ALL = 'كل الأجزاء';
const juzName = (juz: number) => `الجزء ${num(juz)}`;

const holds = (tie: OrderSurah, surahs: ReadonlySet<number>) => surahs.has(tie.surah - 1) || surahs.has(tie.surah);

function tiesFound(juz: readonly number[], typed: string, only?: OrderSurah) {
  const all = orderSurahList();
  const inJuz = new Set(orderInJuz(all, juz).map(s => s.surah));
  const ties = all.filter(s => s.link && inJuz.has(s.surah - 1));
  if (!typed) return ties;
  const number = Number(westernDigits(typed));
  const named = only ? [only.surah] : Number.isInteger(number) ? [number] : searchSurahs(all.map(s => ({ number: s.surah, name: s.name })), typed).map(found => found.number);
  return ties.filter(tie => holds(tie, new Set(named)));
}

// see docs/plans/quran-order-sources.md
export default function OrderScreen() {
  const { palette, onScroll: shrink, atHead } = usePicturePage('links');
  const bottom = useTabBarSpace();
  const scroll = useRef<ComponentRef<typeof FlatList<OrderSurah>>>(null);
  const params = useLocalSearchParams<{ juz?: string; surah?: string }>();
  const asked = Number(params.juz);
  const askedSurah = orderSurahList().find(s => s.surah === Number(params.surah));
  const opened = ORDER_JUZ.includes(asked) ? asked : null;
  const [juz, setJuz] = useState<readonly number[]>(opened ? [opened] : []);
  const [query, setQuery] = useState(askedSurah?.name ?? '');
  useAdjustOn([opened, askedSurah], () => {
    if (opened || askedSurah) { setJuz(opened ? [opened] : []); setQuery(askedSurah?.name ?? ''); }
  });
  const [help, setHelp] = useState(false);
  const typed = useDeferredValue(query.trim());
  const only = typed === askedSurah?.name ? askedSurah : undefined;
  const shown = useMemo(() => tiesFound(juz, typed, only), [juz, typed, only]);
  const elsewhere = juz.length > 0 && shown.length === 0 && tiesFound([], typed).length > 0;
  const pick = (value: number | null) => { setJuz(value === null ? [] : toggledJuz(juz, value)); scroll.current?.scrollToOffset({ offset: 0, animated: false }); };
  const juzBar = (
    <View style={{ paddingTop: 4, paddingBottom: CHIPS_GAP }}>
      <SectionBar titles={[ALL, ...ORDER_JUZ.map(num)]} names={[ALL, ...ORDER_JUZ.map(juzName)]}
        words={[ALL, ...ORDER_JUZ.map(each => (juz.includes(each) ? juzName(each) : num(each)))]} on={juz.length ? juz.map(num) : [ALL]} label="الأجزاء" palette={palette} onPress={title => pick(ORDER_JUZ.find(each => num(each) === title) ?? null)} />
    </View>
  );

  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} help={() => setHelp(true)}
        search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الصلة بين السور', label: 'ابحث في الصلة بين السور' }} />
      <FlatList ref={scroll} data={shown} keyExtractor={s => String(s.surah)} initialNumToRender={2} windowSize={5}
        renderItem={({ item }) => <SurahTie s={item} aims={!!only} palette={palette} />} ItemSeparatorComponent={Gap}
        ListHeaderComponent={<><PageHead art="links" title="الصلة بين السور" line={SECTION_LINE.links} palette={palette} />{juzBar}</>} ListEmptyComponent={<Empty text={elsewhere ? 'لا سورة بهذا الاسم في ما اخترت' : 'لا سورة بهذا الاسم'} palette={palette}
          next={elsewhere ? { label: 'ابحث في جميع الأجزاء', onPress: () => pick(null) } : undefined} />}
        onScroll={shrink} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingHorizontal: PAGE_SIDE, paddingBottom: bottom }} />
      <HelpSheet topic={help ? 'order' : null} onClose={() => setHelp(false)} palette={palette} />
    </PicturePage>
  );
}

import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { FlatList, View } from 'react-native';
import { ayatCount } from '@shared/quran/arabicNumber';
import { SURAHS, surahAyat, type SurahRow } from '@shared/quran/ayatList';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { back } from '@/lib/ways';
import { surahName } from '@shared/quran/surahNames';
import { surahAyatFound } from '@/lib/ayahSearch';
import { useTextSearch } from '@/lib/hooks/useSearch';
import { AyahListRow } from '@/components/AyahListRow';
import { GuideDot, GuideLight } from '@/components/HubGuide';

export default function AyatSurahScreen() {
  const palette = usePalette();
  const asked = Number(useLocalSearchParams<{ surah?: string }>().surah);
  const surah = SURAHS.find(row => row.number === asked);
  const topSpace = useTopBarSpace();
  if (surah) return <SurahAyat surah={surah} />;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <View style={{ paddingTop: topSpace }}><Empty text="لا توجد هذه السورة." palette={palette} /></View>
    </View>
  );
}

function SurahAyat({ surah }: { surah: SurahRow }) {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const name = surahName(surah.number);
  const list = useRef<ComponentRef<typeof FlatList<string>>>(null);
  const top = useRef(0);
  const [query, setQuery] = useState('');
  const { found } = useTextSearch(query, useCallback((typed: string) => surahAyatFound(surah.number, typed), [surah.number]));
  const all = useMemo(() => surahAyat(surah.number).map(ayah => ayah.key), [surah.number]);
  const keys = found ?? all;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: `ابحث في آيات ${name}`, label: `ابحث في آيات سورة ${name}` }} />
      <FlatList ref={list} data={keys} keyExtractor={key => key} initialNumToRender={10} windowSize={7}
        onScroll={event => { top.current = event.nativeEvent.contentOffset.y; shrink(event); }} scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: topSpace, paddingBottom: bottom }}
        ListHeaderComponent={<View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 22 }}>{name}</Text>
          <Text style={{ color: palette.muted, fontSize: 14 }}>{ayatCount(surah.numberOfAyat)}</Text>
        </View>}
        ListEmptyComponent={<Empty text="لا توجد آية مطابقة." palette={palette} />}
        renderItem={({ item, index }) => <View><AyahListRow ayahKey={item} palette={palette} />{index === 0 && <GuideLight step="ayah" />}{index === Math.min(1, keys.length - 1) && <GuideDot step="ayah" lights="none" />}</View>} />
    </View>
  );
}

import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { hereRow } from '@/ui/hereRow';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { appScroll, useShrinkOnScroll } from '@/lib/chrome';
import { usePalette } from '@/lib/theme';
import { back } from '@/lib/ways';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { TermCard, TermName } from '@/components/Bayquniyya';
import { termNamed, termsMatching } from '@shared/hadith/bayquniyya';

export default function HadithTermsScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef<Record<string, number>>({});
  const pending = useRef<string>(undefined);
  const [query, setQuery] = useState('');
  const terms = useMemo(() => termsMatching(query), [query]);
  const { term } = useLocalSearchParams<{ term?: string }>();
  const [arrived, setArrived] = useState<string>();
  const toTerm = () => {
    const y = pending.current === undefined ? undefined : tops.current[pending.current];
    if (y === undefined) return;
    pending.current = undefined;
    appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, y - topSpace - 8), animated: false }), false);
  };
  useOnChange([term], () => {
    if (!term || !termNamed(term)) return;
    pending.current = term;
    setArrived(term);
    router.setParams({ term: undefined });
    if (query) {
      tops.current = {};
      setQuery('');
    } else toTerm();
  });
  const here = (name: string) => hereRow(palette, name === arrived, { padding: 8, label: name });
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في مصطلحات الحديث', label: 'ابحث عن مصطلح' }} />
      <ScrollView ref={scroll} onScroll={shrink} onContentSizeChange={toTerm} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 8, paddingBottom: bottom, gap: 14 }}>
        {!terms.length && <Empty text="لا مصطلح بهذا الاسم. جرّب كلمة أقصر." palette={palette} />}
        {terms.map(each => (
          <View key={each.name} style={[{ gap: 6 }, arrived === each.name && [{ paddingVertical: 8 }, here(each.name).style]]} onLayout={event => { tops.current[each.name] = event.nativeEvent.layout.y; toTerm(); }}>
            <View accessible accessibilityRole="header" accessibilityLabel={here(each.name).accessibilityLabel}><TermName term={each} palette={palette} /></View>
            <TermCard term={each} palette={palette} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

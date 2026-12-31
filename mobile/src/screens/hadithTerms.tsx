import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { hereRow } from '@/ui/hereRow';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Empty from '@/ui/Empty';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { appScroll } from '@/lib/chrome';
import { back } from '@/lib/ways';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { TermCard } from '@/components/Bayquniyya';
import SectionHead from '@/components/SectionHead';
import { TERM_PICTURES } from '@/components/hadithTermPictures';
import { termNamed, termsMatching } from '@shared/hadith/bayquniyya';

const TERM_SHAPE = 1 / 0.3;
const TITLE_SIDE = 0.55;
const ONE_WORD = 12;

const FIRST_TERMS = 4;

export default function HadithTermsScreen() {
  const { palette, onScroll, atHead } = usePicturePage('mustalah');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef<Record<string, number>>({});
  const pending = useRef<string>(undefined);
  const [query, setQuery] = useState('');
  const terms = useMemo(() => termsMatching(query), [query]);
  const { term } = useLocalSearchParams<{ term?: string }>();
  const [arrived, setArrived] = useState<string>();
  const more = useMoreOnScroll(terms.length, query, { first: FIRST_TERMS });
  const shown = Math.max(more.shown, terms.findIndex(({ name }) => name === arrived) + 1);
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
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في مصطلحات الحديث', label: 'ابحث عن مصطلح' }} />
      <ScrollView ref={scroll} onLayout={more.onLayout} onContentSizeChange={(width, height) => { toTerm(); more.onContentSizeChange(width, height); }} onScroll={event => { onScroll(event); more.onScroll(event); }} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 40 }}>
        <PageHead art="mustalah" title="مصطلحات الحديث" palette={palette} />
        {!terms.length && <Empty text="لا مصطلح بهذا الاسم. جرّب كلمة أقصر." palette={palette} />}
        {terms.slice(0, shown).map(each => (
          <View key={each.name} style={{ gap: 8 }} onLayout={event => { tops.current[each.name] = event.nativeEvent.layout.y; toTerm(); }}>
            <SectionHead picture={TERM_PICTURES[each.name]} shape={TERM_SHAPE} side={TITLE_SIDE} title={each.name} label={here(each.name).accessibilityLabel} size={each.name.length > ONE_WORD ? 26 : 38} palette={palette} />
            <View style={arrived === each.name && [{ paddingVertical: 8 }, here(each.name).style]}><TermCard term={each} palette={palette} /></View>
          </View>
        ))}
      </ScrollView>
    </PicturePage>
  );
}

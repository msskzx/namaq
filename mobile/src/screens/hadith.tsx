import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSwitchIn } from '@/ui/switchIn';
import { useFocusEffect } from 'expo-router';
import { openBook, goTo } from '@/lib/ways';
import { ReportCard } from '@/components/ReportCard';
import { num } from '@shared/quran/arabicNumber';
import TopBar, { TOP_BAR, useTopBarSpace } from '@/ui/TopBar';
import Tabs from '@/ui/Tabs';
import Empty from '@/ui/Empty';
import LoadingDots from '@/ui/LoadingDots';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { fortyCollection } from '@/lib/hadith';
import { sahihIndex, SAHIH_SLUGS, lastRead } from '@/lib/sahih';
import { hadithFound } from '@/lib/hadithSearch';
import { useTextSearch } from '@/lib/hooks/useSearch';
import { ContinueHadithPost } from '@/components/HomeFeed';
import HubGuide, { GuideDot, GuideStop, type Scroller } from '@/components/HubGuide';
import { finishStep } from '@/lib/guides';
import { useGuidePress } from '@/lib/hooks/useGuidePress';
import { HeadPictures } from '@/ui/headArt';
import { FortyList } from '@/components/FortyCard';
import { openAdhkar } from '@/lib/adhkar';
import { List, ScrollText } from 'lucide-react-native';
import PictureLink from '@/ui/PictureLink';
import { BAYQUNIYYA } from '@shared/hadith/bayquniyya';

const SAHIH_LINE: Record<typeof SAHIH_SLUGS[number], string> = { bukhari: 'أحاديث صحيحة جمعها البخاري', muslim: 'أحاديث صحيحة جمعها مسلم' };

function Books({ scroll, palette }: { scroll: Scroller; palette: Palette }) {
  const forty = fortyCollection().books.nawawi;
  return (
    <View style={{ gap: 8 }}>
      {SAHIH_SLUGS.map(slug => <PictureLink key={slug} door Icon={ScrollText} art={slug} title={sahihIndex(slug).title} sub={SAHIH_LINE[slug]} onPress={() => openBook(slug)} palette={palette} />)}
      <GuideStop step="short" scroll={scroll}><PictureLink door Icon={ScrollText} art="forty" title={forty.title} sub="أحاديث جامعة اختارها النووي" onPress={() => openBook('forty')} palette={palette} /></GuideStop>
      <GuideStop step="adhkar" scroll={scroll} edge><PictureLink door Icon={List} art="adhkar" title="الأذكار" sub="أذكار اليوم والليلة" onPress={() => openAdhkar(null)} palette={palette} /></GuideStop>
      <PictureLink door Icon={ScrollText} art="mustalah" title={BAYQUNIYYA.title} sub="أبيات في أنواع الحديث" onPress={() => goTo('/bayquniyya')} palette={palette} />
    </View>
  );
}

type Found = 'hadith' | 'babs' | 'forty';

const FOUND: readonly Found[] = ['hadith', 'babs', 'forty'];

const SEARCH_STEP = 40;
const FIELD_DROP = 6;

export default function HadithScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('hadith', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  const [query, setQuery] = useState('');
  const { query: typed, found, waiting } = useTextSearch(query, hadithFound);
  const [picked, setPicked] = useState<{ typed: string; key: Found } | null>(null);
  const lists = found ? ([
    { key: 'hadith', label: `الأحاديث ${num(found.hadith.length)}`, size: found.hadith.length },
    { key: 'babs', label: `الأبواب ${num(found.babs.length)}`, size: found.babs.length },
    { key: 'forty', label: `الأربعون ${num(found.forty.length)}`, size: found.forty.length },
  ] as const).filter(list => list.key === 'hadith' || list.size) : [];
  const list: Found = (picked?.typed === typed ? lists.find(each => each.key === picked.key)?.key : undefined)
    ?? lists.find(each => each.size)?.key ?? 'hadith';
  const [typing, setTyping] = useState(false);
  const results = lists.some(each => each.size > 0);
  useGuidePress('find', results ? 1 : 0);
  const point = <GuideDot step="find" at="end" />;
  const switchIn = useSwitchIn(list, FOUND);
  const [drawn, setDrawn] = useState({ typed: '', list, count: SEARCH_STEP });
  const count = drawn.typed === typed && drawn.list === list ? drawn.count : SEARCH_STEP;
  const [, setSeen] = useState(0);
  const read = lastRead();
  useFocusEffect(useCallback(() => { setSeen(was => was + 1); }, []));
  const scrolled = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    onScroll(event);
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    if (found && contentOffset.y + layoutMeasurement.height > contentSize.height - 800) setDrawn({ typed, list, count: count + SEARCH_STEP });
  };
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, onFocus: () => setTyping(true), onBlur: () => setTyping(false), placeholder: 'ابحث في الأبواب والأحاديث', label: 'ابحث في الصحيحين' }} />
      {!results && <View pointerEvents="none" style={{ position: 'absolute', top: topSpace - TOP_BAR + FIELD_DROP, left: 12, right: 12, height: TOP_BAR - 2 * FIELD_DROP, zIndex: 3 }}><GuideDot step="find" at="under" lights={typing ? 'none' : 'this'} bubble /></View>}
      <ScrollView ref={scroll} onScroll={scrolled} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: found || waiting ? topSpace + 16 : topSpace, paddingBottom: bottom, gap: 24 }}>
        {found ? <>
          {lists.length > 1 && <Tabs label="نتائج البحث" options={lists.map(({ key, label }) => ({ key, label }))} value={list} onChange={key => setPicked({ typed, key })} palette={palette} fill />}
          <Animated.View key={list} entering={switchIn} style={{ gap: 12 }}>
            {list === 'babs' && found.babs.slice(0, count).map((hit, i) => <View key={`b-${hit.book}-${hit.kitab}-${hit.bab}`}><ReportCard hit={hit} query={typed} onPick={() => finishStep('find')} palette={palette} />{i === 0 && point}</View>)}
            {list === 'forty' && <FortyList point={point} entries={found.forty.slice(0, count)} palette={palette} onOpen={n => goTo({ pathname: '/hadith-forty', params: { n: String(n) } })} />}
            {list === 'hadith' && <>
              {found.hadith.slice(0, count).map((hit, i) => <View key={`h-${hit.book}-${hit.n}`}><ReportCard hit={hit} query={typed} palette={palette} />{i === 0 && point}</View>)}
              {!found.hadith.length && <Empty text="لا حديث فيه هذه الكلمات" palette={palette} />}
            </>}
          </Animated.View>
        </> : waiting ? <LoadingDots label="يبحث في الصحيحين" /> : <>
          {read && <HeadPictures.Provider value><ContinueHadithPost slug={read.slug} n={read.n} palette={palette} /></HeadPictures.Provider>}
          <HubGuide hub="hadith" scroll={scroll} palette={palette} />
          <Books scroll={scroll} palette={palette} />
        </>}
      </ScrollView>
    </View>
  );
}

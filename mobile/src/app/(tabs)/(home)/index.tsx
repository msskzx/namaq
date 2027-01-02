import { useCallback, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { newVisit } from '@shared/feedSeen';
import { interestsAsked } from '@shared/interests';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import InTurn from '@/ui/InTurn';
import WhenRead from '@/components/WhenRead';
import Welcome from '@/components/Welcome';
import { Feed, ReadingCard, homeGate } from '@/components/HomeFeed';
import { HeadPictures } from '@/ui/headArt';
import HomeSections, { SectionsButton } from '@/components/HomeSections';
import HubGuide, { GuideDot } from '@/components/HubGuide';
import { MemorizedPrompt } from '@/components/Memorized';
import { InterestChips, onlyOf, usePicked } from '@/components/Interests';
import { goTo } from '@/lib/ways';
import { markOnce } from '@shared/startupTiming';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabRetap } from '@/lib/tabRetap';
import { usePalette } from '@/lib/theme';
import { useLater } from '@/lib/hooks/useLater';
import { signal } from '@/lib/hooks/useSeenOnScreen';
import { noteActivity } from '@/lib/touches';
import { setOpen } from '@/lib/idle';
import { showsSideList } from '@/ui/column';

const NEAR_END = 1200;
const KEPT_FEEDS = 3;

export default function HomeScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const [chosen, setOnly] = useState<string | null>(null);
  const picked = usePicked();
  const welcomed = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const [atHome, setAtHome] = useState(welcomed);
  if (atHome && !welcomed) setAtHome(false);
  const only = onlyOf(chosen, picked);
  const [nearEnd, setNearEnd] = useState<Record<string, number>>({});
  const askedAt = useRef(0);
  const seenTo = useRef({ y: 0, height: 0 });
  const content = useRef(0);
  const [moved] = useState(signal);
  const check = (contentHeight: number) => {
    content.current = contentHeight;
    if (!contentHeight || !seenTo.current.height) return;
    if (contentHeight !== askedAt.current && seenTo.current.height + seenTo.current.y > contentHeight - NEAR_END) {
      askedAt.current = contentHeight;
      setNearEnd(now => ({ ...now, [only ?? '']: (now[only ?? ''] ?? 0) + 1 }));
    }
  };
  const [kept, setKept] = useState<(string | null)[]>([null]);
  if (!kept.includes(only)) setKept([null, only, ...kept.filter(view => view !== null)].slice(0, KEPT_FEEDS + 1));
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    noteActivity();
    shrink(event);
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    seenTo.current = { y: contentOffset.y, height: layoutMeasurement.height };
    check(contentSize.height);
    moved.tell();
  };
  const bottom = useTabBarSpace();
  const window = useWindowDimensions();
  const listed = showsSideList(window.width, window.height);
  const topSpace = useTopBarSpace();
  const screenBottom = useCallback(() => seenTo.current.y + seenTo.current.height, []);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshes, setRefreshes] = useState(0);
  const later = useLater();
  const refresh = () => { setRefreshing(true); askedAt.current = 0; setNearEnd({}); setRefreshes(was => was + 1); newVisit(); later.after(600, () => setRefreshing(false)); };
  useFocusEffect(useCallback(() => {
    setOpen(homeGate, true);
    return () => setOpen(homeGate, false);
  }, []));
  useTabRetap('index', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar onSettings={() => goTo('/settings')} search={() => goTo('/search')} searchMark={<GuideDot step="search" at="under" bubble />} />
      <ScrollView ref={scroll} onScroll={onScroll} onLayout={event => { markOnce('home laid out'); seenTo.current.height = event.nativeEvent.layout.height; check(content.current); }}
        onContentSizeChange={(_w, h) => check(h)} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} progressViewOffset={topSpace} tintColor={palette.accent} colors={[palette.accent]} progressBackgroundColor={palette.card} />}
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom }}>
        <HeadPictures.Provider value>
        <View style={{ gap: 20 }}>
        {welcomed && <HubGuide hub="home" scroll={scroll} palette={palette} />}
        {!listed && <HomeSections scroll={scroll} />}
        <InterestChips lead={listed ? undefined : <SectionsButton palette={palette} />} only={only} onOnly={id => { askedAt.current = 0; setOnly(id); }} palette={palette} />
        {kept.filter(view => onlyOf(view, picked) === view).map(view => (
          <View key={view ?? ''} style={view === only ? undefined : { display: 'none' }}>
            {!view && welcomed && <ReadingCard palette={palette} />}
            {!view && welcomed && <MemorizedPrompt palette={palette} />}
            <WhenRead draw={() => welcomed && <InTurn now={atHome}><Feed palette={palette} nearEnd={nearEnd[view ?? ''] ?? 0} only={view} shown={view === only} refresh={refreshes}
              screenBottom={screenBottom} moved={moved} topSpace={topSpace} bottomSpace={bottom} /></InTurn>} />
          </View>
        ))}
        </View>
        </HeadPictures.Provider>
      </ScrollView>
      <Welcome palette={palette} />
    </View>
  );
}

export { ErrorBoundary } from '@/components/CrashScreen';

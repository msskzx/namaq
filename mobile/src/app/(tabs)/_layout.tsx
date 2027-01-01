import { useRef } from 'react';
import { Tabs } from 'expo-router/js-tabs';
import { useSegments } from 'expo-router';
import Spotlight from '@/ui/Spotlight';
import GuideBubble from '@/components/GuideBubble';
import TabBar from '@/ui/TabBar';
import { SwipeTabs, TabSlide } from '@/ui/TabSwipe';
import { noteTab, noteTabs } from '@/lib/ways';
import { noteOpenTab, openPage, type TabsState } from '@/lib/tabGroups';
import { SWIPE_ORDER, readyBeside, slotOf, swipesFrom, tabSlide } from '@/lib/tabSwipe';
import { useOnChange } from '@/lib/hooks/useOnChange';

type TabsNavigation = { navigate: (name: string) => void; preload: (name: string) => void; getState: () => TabsState };

export default function TabsLayout() {
  const segments = useSegments();
  const { tab, page } = openPage(segments);
  const navigation = useRef<TabsNavigation | null>(null);
  useOnChange([tab, page], () => {
    const swipes = swipesFrom(tab, page);
    tabSlide.allowed.set(swipes);
    if (swipes) readyBeside(tab, beside => navigation.current?.preload(beside));
  });
  const land = (slot: number) => { if (SWIPE_ORDER[slot]) navigation.current?.navigate(SWIPE_ORDER[slot]); };
  return (
    <>
    <SwipeTabs onSlot={land}>
      <Tabs tabBar={props => <TabBar {...props} />} backBehavior="history" detachInactiveScreens={false}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
        screenLayout={({ route, children }) => <TabSlide tab={route.name} open={route.name === tab}>{children}</TabSlide>}
        screenListeners={({ route, navigation: tabs }) => ({ focus: () => {
          navigation.current = tabs;
          noteTabs(() => tabs.getState());
          noteTab(route.name);
          noteOpenTab(route.name);
          tabSlide.drag.set(0);
          tabSlide.base.set(slotOf(route.name));
        } })}>
        <Tabs.Screen name="(home)" />
        <Tabs.Screen name="(read)" />
        <Tabs.Screen name="(quizzes)" />
        <Tabs.Screen name="(scenes)" />
        <Tabs.Screen name="(hadith)" />
        <Tabs.Screen name="(tarajim)" />
        <Tabs.Screen name="(library)" />
        <Tabs.Screen name="(quran)" />
      </Tabs>
    </SwipeTabs>
    <Spotlight />
    <GuideBubble />
    </>
  );
}

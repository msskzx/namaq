---
title: "iOS hides the tabs the web build keeps drawn"
summary: "The tab swipe slid a black page in on the iPhone while the web build showed the neighbour tab. On iOS the tab navigator's screens go through react-native-screens, which hides every tab that is not open with display none even when nothing is detached; on the web that package is off and a plain view keeps the tab drawn."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "After #1535 the owner saw black during every tab swipe on the iPhone (2026-12-13), while Playwright and `npm run phone` showed the neighbour tab sliding in. `detachInactiveScreens={false}` only keeps the screens mounted. `BottomTabView` still wraps each tab in `MaybeScreen`, which on iOS and Android renders `react-native-screens`' `Screen` with `enabled={false}`; that branch of `InnerScreen` sets `display: 'none'` whenever `activityState` is 0, which it is for every tab but the focused one. `TabSlide` moved and showed a child of a hidden view. On the web `screensEnabled()` is false, so `MaybeScreen` is a plain `View` and the bug cannot be seen there. Tabs are also lazy: a tab never opened had no content until the pan started and asked for it."
approach: "`SwipeTabs` (`mobile/src/ui/TabSwipe.tsx`) provides `ScreenContext`, the package's own hook for replacing its screen view, with `KeptScreen`: a screen asked not to be detached (`enabled === false`) is a plain view that keeps its children drawn, and it gives the default `InnerScreen` back to everything inside it, so stacks within a tab are unchanged. `TabSlide` alone decides what shows (opacity). When a bar tab's first page is open (the only place a swipe starts), `readyBeside` preloads the two tabs a swipe can bring in, at idle, as a native page view keeps its neighbours ready."
outcome: "open"
conditions: "expo-router 58 JS tabs, react-native-screens 4.30.1 (`src/components/Screen.tsx`, the `enabled` false branch), iOS. 2026-12-13."
evidence: "mobile/src/ui/TabSwipe.tsx; mobile/src/lib/tabSwipe.ts readyBeside; mobile/src/lib/tabSlide.test.ts besideSlot"
implication: "A web build cannot show whether a native screen is hidden: anything that relies on a navigator screen staying drawn while not focused needs this path read in react-native-screens, and an Expo Go check. The same display none likely made the home feed measure its cards as zero while away on iOS too, the bug R0084 met on the web."
date: "2026-12-13"
topics: ["mobile","ui-state"]
buildsOn: ["namaq/R0084-a-tab-swipe-slides-the-navigators-own-screens"]
---

Startup cost on the web export at 4x CPU, three runs each over 40 s after load: longest task unchanged (about 1.7 s), blocked time +0.6 s, used heap 157 MB to 166 MB, about 470 more elements (the hadith and tarajim tabs beside home). The outcome stays open until the owner swipes on the phone.

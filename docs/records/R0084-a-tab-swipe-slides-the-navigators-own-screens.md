---
title: "A tab swipe slides the navigator's own screens"
summary: "Swiping between the five main tabs had to follow the finger, keep each tab as it was left, and never take a sideways drag from a strip, chart, tree or matrix on the page. A paging list could not hold the tabs, so the tab navigator keeps its screens and they are moved instead, and a sideways piece marks the touch as its own."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The owner wanted Instagram-like swiping between the bar tabs (2026-12-12): the page follows the finger, a finger moving right brings in the tab on the left, only from a tab's first page, never stealing an existing sideways gesture. `ui/Pager` cannot hold the tabs: each tab is a stack in expo-router's JS tabs, which renders the screens itself and, by default, detaches the ones not shown, so the neighbour had nothing on screen to slide in. Top tabs (react-native-tab-view) need a pager package, which `shared/onePager.test.ts` refuses. A gesture-handler Pan around the navigator also races every horizontal ScrollView and pan inside the page."
approach: "`Tabs` gets `detachInactiveScreens={false}`, a transparent `sceneStyle`, and a `screenLayout` that wraps each tab in `TabSlide`, which moves it by `(base - slot) * width + drag` from shared values in `mobile/src/lib/tabSwipe.ts`. One Pan (`SwipeTabs`, `mobile/src/ui/TabSwipe.tsx`) with manual activation drives `drag`; it fails at once off a first page, on a vertical move, with two fingers or when `held` is set. When the slide settles it sets `base` and `drag` together on the UI thread, then navigates, so nothing jumps when React catches up. A sideways piece (`RowScroll`, `StripTabs`, `BarStrip`, the charts, maps and chip rows, and the tree, matrix and story-place pans) sets `held` on touch down through `HoldTabSwipe` or `useTabSwipeHold`, a Manual gesture that never activates, so it takes nothing from the scroll view or pan inside it; a long press that turns into a drag (selecting words in an ayah, lifting a surah) sets it when the press starts. The ayah page swipes on `ui/Pager`; its trees and compare sections hold the pager while touched."
outcome: "open"
conditions: "expo-router 58 JS tabs, react-native-gesture-handler 3 (builder API), Reanimated 4.7; checked in the web export. 2026-12-12."
evidence: "mobile/src/lib/tabSlide.ts + tabSlide.test.ts; mobile/src/ui/TabSwipe.tsx; mobile/src/app/(tabs)/_layout.tsx; mobile/src/lib/ayahOrder.test.ts"
implication: "A new sideways piece that can sit on a tab's first page wraps its scroll view in `HoldTabSwipe` (or composes `useTabSwipeHold()` with its own gesture). The outcome stays open until the owner swipes it in Expo Go: native arbitration between the Pan and UIScrollView does not run in the web build."
date: "2026-12-12"
topics: ["mobile","ui-state"]
buildsOn: ["namaq/R0078-a-pager-keeps-its-neighbours-mounted"]
---

Only the open tab is seen, and its two neighbours while a finger drags (`shownWhile`); every tab but the open one is hidden from VoiceOver. A tab nobody drags stays where the navigator puts it, under the open tab, at opacity 0. Keeping them all drawn off screen made Playwright and VoiceOver find other tabs' words. `display: none` lost their layout instead: the home feed measured its card tops as zero while hidden and placed a new save on screen. Tabs not in the bar (the mushaf and the library) cannot be swiped to or from.

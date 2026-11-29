---
title: "A page many tabs open lives in every tab"
summary: "The ayah page, a prophet's story, the info pages and the quiz setup pages sat in the root stack over the tabs, so they covered the tab bar; an expo-router array group puts one route file in every tab's stack, and the opener names the tab the person is in."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The owner saw no bottom bar on the ayah page and asked why. The tab bar is drawn by the Tabs navigator, and AppShell's root Stack held (tabs) plus pages pushed over it: the ayah page, a prophet's story, about/privacy/attributions, the custom quiz and the group quiz start. Each was put there because many tabs open it and it had to belong somewhere; nobody chose to hide the bar. R0047 had already noted these root pages swiped back from the wrong edge."
approach: "One route file in the array group (tabs)/(home,quran,hadith,tarajim,library,read,quizzes)/ gives each tab's stack its own copy. The mushaf and the quizzes became stacks ((read), (quizzes)) so they can hold it too. openInTab in lib/ways.ts pushes /(tabs)/<open tab>/ayah, with the open tab noted by the Tabs screenListeners, rather than a bare /ayah: expo-router picks among the copies by likeness to the current segments, and naming the group does not lean on that ranking, including right after dismissAll when leaving a full-screen page. Pages only one tab opens moved into that tab (info pages to home, quiz setup to quizzes). A quiz in progress and the group room moved into the quizzes stack too, and the tab bar hides itself on them (HIDES_BAR): in the root stack, an ayah link inside a quiz had to close the quiz to reach a tab. The root stack keeps only a scene."
outcome: "solved"
conditions: "expo-router ~58 (array groups expand into existing group folders in getRoutesCore), js-tabs with the app's own floating TabBar. 2026-11-29."
evidence: "e2e/featureMap.test.ts (shows the tab bar on every screen but those that fill the screen; opens a screen many tabs lead to inside each tab); mobile/src/lib/ways.ts openInTab; e2e/journeys/bottom-bar-in-tabs.json"
implication: "A page with a back arrow goes in a tab's stack; when several tabs open it, give it the array group, not the root stack. A page that covers the bar needs a reason in the feature map (covers); one people open other pages from belongs in a tab with the bar hidden, so those pages open over it."
date: "2026-11-29"
topics: ["mobile","ui-state"]
buildsOn: ["R0047"]
---

A page in the array group must leave room for the floating bar and say what a
tap on its open tab does (`shared/firstFrame.test.ts` walks every route under
`(tabs)`, by its full page name such as `prophets/[slug]`). The tab bar's open
page is `useSegments` from the third segment on, joined, so a story is not
taken for the prophets list.

## Tried

- a bare `router.push('/ayah')` → read in expo-router's getStateFromPath-forks:
  copies are ranked by the groups they share with the current segments; it was not
  used, so the choice does not depend on when those segments update

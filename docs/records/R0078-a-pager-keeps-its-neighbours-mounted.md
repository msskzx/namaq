---
title: "A pager keeps its neighbours mounted"
summary: "The solo quiz turned questions with a hand-made pan that moved only the shown question, so a drag showed black where the next one should be, and an animation cut short left the question half off the screen. Moving it onto the shared native Pager fixed the paging, but the pages beside the shown one now stay mounted, and that changed four things: their handlers, their text fields, their drags and what tests and VoiceOver find."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "`QuestionSwipe` was a gesture-handler Pan on the shown question alone. It slid the page out with `withTiming`, then turned the question from the animation's callback. When the animation did not finish, the callback returned early and nothing put the page back, which is the owner's screenshot of 2026-12-04 (a question parked half off the screen). The web build cannot run native gestures, so agents who used the quiz never swiped it, and reviewers had no rule that page turns go through `ui/Pager`."
approach: "The quiz draws each question as a `Pager` page (a horizontal inverted FlatList with `pagingEnabled`). Keeping the neighbours mounted brought four changes. First, a handler on a page acts on the run in the store at the moment of the event (`getRun()`), never on the `run` the page was drawn with: FlatList does not redraw every mounted cell on every change, so a neighbour drawn before an answer later wrote back a run without it (a lost answer in the which-surah test, 3 of 12 runs). Second, a page's hidden text field keeps the keyboard after a swipe, so the pager has `keyboardDismissMode=\"on-drag\"`, and `keyboardShouldPersistTaps=\"handled\"` so the outer list does not swallow the tap on the next box. Third, a drag inside a page (the surah-order tray's lifted surah) calls `useHoldPager()(true)` and the pager stops scrolling until the drop, the same answer as R0058 gave for the reader. Fourth, the pages beside the shown one are `aria-hidden`, as UIPageViewController exposes only its current page, so VoiceOver and role queries find only the shown question. That exposed a dhikr test that had passed by clicking the neighbouring page. On the web, a removed pager also fired one last scroll at offset 0 after unmount, which re-set a submitted quiz; `useWebScrollEnd` now ignores calls after unmount."
outcome: "open"
conditions: "react-native 0.88, gesture-handler 3, Reanimated 4.7, Expo Go on the owner's iPhone; the web export and Playwright for checks. 2026-12-04."
evidence: "mobile/src/ui/Pager.tsx; mobile/src/screens/quiz/play.tsx (QuestionPage, act); mobile/src/ui/OrderTray.tsx (holdPager, abandon); mobile/src/lib/hooks/useWebScrollEnd.ts; e2e/app/quizzes.spec.ts (sideways swipe test); /mnt/project-files/app-hardening/real-phone-checks.md, «Quiz paging»"
implication: "A page-to-page swipe uses `ui/Pager`, not a new pan. Anything drawn as a Pager page reads the store when an event fires, gives up the keyboard on a swipe, holds the pager while it drags, and is checked in tests by role (hidden neighbours drop out). The outcome stays open until the owner swipes it in Expo Go."
date: "2026-12-04"
topics: ["mobile","ui-state"]
buildsOn: ["namaq/R0058-a-pinch-inside-react-natives-scroll-view-loses-to-the-scroll"]
---

The ayah sheet moved onto `Pager` next, and `QuestionSwipe` was deleted. Its المتشابهات section keeps the pager still (`locked`), as its tree pager swipes between trees itself.

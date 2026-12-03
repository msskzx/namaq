# Links open in the tab you are in

Owner, 2026-12-03 (thread «Redesign the surah topics view»): jumping from the ayah page into the mushaf left no way back. The mushaf is a tab root, so it has no back button, and the jump switches the bottom bar to it. The owner then asked whether the mushaf is the only page like this. It is the only jump target with no back at all. But about 90 links in the app switch tabs (`toTab`, `openIntent`): a person (11 places), a battle (10), compare, trees, books, a word, a story and more. Those pages have a back button, but back goes to that tab's hub, not to the page the reader came from.

The owner chose «every link pushes in your tab». A link opens its page on top of the tab the reader is in, and back returns to where they were. The bottom bar is the only thing that changes tabs, and each tab keeps its own history. This is the iOS standard (Apple HIG, Tab bars: a tab keeps its own navigation; content opens inside the current tab). The ayah page and the prophet story already work this way (#1288, R0073).

## Rule

- A link to a content page pushes it into the open tab's stack.
- A link to a tab's hub (`/`, `/quran`, `/hadith`, `/tarajim`, `/quizzes`, `/books`) still switches tabs. A hub is a section, not a page you read.
- The mushaf tab stays as the reader's own reading. Its saved place (`reader-place`) moves only there.
- A mushaf opened from a link is a pushed page, `mushaf`, at the given ayah. It does not move the saved place. Its long-press tools push on top of it, and back returns to the same mushaf page.

## Steps

1. **Pushed mushaf** (first PR, with the topic rows): add a `mushaf` route to the shared array group `(home,quran,hadith,tarajim,library,read,quizzes)/`.
   - It renders `Reader` with `own={false}`: the start ayah, recite and review come from route params, not the global `Intent`, and the reader writes no `reader-place`.
   - Every `openIntent({ tab: 'read', … })` becomes `openMushaf(at, opts)`, which pushes it with `openInTab`. That is 15 call sites.
   - The topics view's rows on the ayah page become tappable.
2. **Content pages into the shared group** (second PR): move every non-hub page into the array group:
   - tarajim pages: person, battle(s), story/stories, ties, nasab, between, life, atlas, people;
   - hadith pages: hadith-book/kitab/sahih/unit/forty;
   - book;
   - Quran tools: `QURAN_TOOLS`;
   - utilities, dhikr, search.

   `toTab({ pathname: … })` for those becomes `openInTab`. `toTab` stays only for hubs. Quiz pages stay in `(quizzes)`.
3. **Intents become params.** `compare` and `branches` read a global `Intent` store that one screen consumes. With a copy of the screen in every tab, the store would go to whichever instance reads it first. So their intent moves into route params, as the mushaf's does in step 1.
4. **Singular screens.** `dangerouslySingular` now works per stack: in the array group each tab has its own copy. Tools that are singular today (`one(name)`), the book, and utilities stay singular inside each tab's stack.
5. **Guards and tests.**
   - `e2e/featureMap.mjs` and its test, which check that tab folders match the array group, get updated.
   - The e2e specs that expect a tab switch change.
   - New e2e:
     - from the ayah page, open the mushaf and go back to the ayah page;
     - from the mushaf, open a tool, then go back to the same mushaf page;
     - a person link from the hadith tab keeps the hadith tab.

## Risks

- **One audio bar:** a second `Reader` mounted at once (the tab's reader plus a pushed one). The shared audio player and the listening bar must show once (the «استمع» test checks one toolbar). The pushed reader's sheets, index and actions are its own state, which is fine.
- **Memory:** a full Reader in several tab stacks at once.
- **Deep links and `router.navigate` with anchor:** paths inside the array group must be written with their tab (`/(tabs)/${openTab}/…`), as `openInTab` does.
- **Web export:** the web export (`npm run phone`) must keep working for the routes that move.

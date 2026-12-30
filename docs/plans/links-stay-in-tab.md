# Links open in the tab you are in

Owner, 2026-12-03 (thread «Redesign the surah topics view»): jumping from the ayah page into the mushaf left no way back. The mushaf is a tab root, so it has no back button, and the jump switches the bottom bar to it. The owner then asked whether the mushaf is the only page like this. It is the only jump target with no back at all. But about 90 links in the app switch tabs (`toTab`, `openIntent`): a person (11 places), a battle (10), compare, trees, books, a word, a story and more. Those pages have a back button, but back goes to that tab's hub, not to the page the reader came from.

The owner chose «every link pushes in your tab». A link opens its page on top of the tab the reader is in, and back returns to where they were. The bottom bar is the only thing that changes tabs, and each tab keeps its own history. This is the iOS standard (Apple HIG, Tab bars: a tab keeps its own navigation; content opens inside the current tab). The ayah page and the prophet story already work this way (#1288, R0073).

## Rule

- A link to a content page pushes it into the open tab's stack.
- A link to a tab's hub (`/`, `/quran`, `/hadith`, `/tarajim`, `/scenes`, `/quizzes`, `/books`) still switches tabs. A hub is a section, not a page you read.
- The mushaf tab stays as the reader's own reading. Its saved place (`reader-place`) moves only there.
- A mushaf opened from a link is a pushed page, `mushaf`, at the given ayah. It does not move the saved place. Its long-press tools push on top of it, and back returns to the same mushaf page.
- Two kinds of mushaf link (owner's defaults, 2026-12-03). **Show this ayah** («في المصحف», a search hit, a topic row, a book's ayah) pushes the mushaf in the open tab. **Start reading or reciting** (continue reading, «سمّع», a juz, review of forgotten ayat) still switches to the mushaf tab, since that is the reader's own place.
- A scene («مشاهد») is a page of the open tab with the bar hidden (`HIDES_BAR`), so a page opened inside it goes back to it (2026-12-24). It used to cover the tabs, and a link had to close it first.
- A hub link keeps the target tab's own history, as a tap on its bar button does.
- Inside the mushaf tab, a «في المصحف» link pushes a second mushaf on top. Back returns to the page you were reading.
- The topics view's rows on the ayah page open the pushed mushaf at the section's first ayah. In the mushaf's topics sheet, rows still turn the page.

## One page for two quick presses

Owner, 2026-12-23: two quick presses on a link opened its page twice. The page underneath takes touches until the new page is drawn, so a slow page made it likelier.

- Every opening goes through `openOnce` (`mobile/src/lib/openOnce.ts`): `goTo`, `openInTab`, `pushPage` (a page outside the tabs, or a quiz page) and the iOS card zoom (`ZoomOpen`). It drops a request for the page that is already opening. A request for any other page opens at once.
- The page is held from the first press until 500 ms after the stack shows it, which covers the slide. The phone handles a press made while the page was being drawn only after drawing it, so a time counted from the first press would be too short on a slow page. A page that never shows is held for five seconds. The first change of screen starts the 500 ms. Returning to the screen that opened the link releases it immediately, so a reader can open it again.
- `seed` and `asked` are left out of the comparison. Each press on a quiz link draws a new seed, and `askedNow` puts the time of the press in a link so that a page already open takes the request again. Both still ask for the same page. A link never carries the time under another name.

## Steps

1. **Pushed mushaf** (first PR, with the topic rows): add a `mushaf` route to the shared array group `(home,quran,hadith,tarajim,library,read,quizzes,scenes)/`.
   - It renders `Reader` with a `start` (ayah and word) from route params. A reader with a start writes neither `reader-place` nor the last recite, ignores the global `Intent`, and shows a back button.
   - The TabBar hides on `mushaf` as on `read`. The immersive flag counts its holders, so two mounted readers never undo each other.
   - "Show this ayah" calls go through `openMushaf(at, word)` (`lib/ways.ts`), which pushes it with `openInTab`. "Start reading" calls keep `openIntent({ tab: 'read', … })`.
   - The topics view's rows on the ayah page become tappable.
2. **Content pages into the shared group** (second PR): move every non-hub page into the array group:
   - tarajim pages: person, battle(s), story/stories, ties, nasab, between, life, atlas, people;
   - hadith pages: hadith-book/kitab/sahih/unit/forty;
   - book;
   - Quran tools: `QURAN_TOOLS`;
   - utilities, dhikr, search.

   Every link goes through `goTo` (`lib/ways.ts`): a hub switches tabs, and any other page is pushed with `openInTab`. Quiz pages stay in `(quizzes)`. A tool's «الأدوات» button and the book's «المكتبة» button show only in their own tab (quran, library); in another tab the page shows a back button instead.

   The about 30 bare `router.push` calls to those pages (BattleLine, PersonRows, ties, person, atlas, the hadith pages, tarajim, `openBook`, `openKitab`, `openBab`) also go through `openInTab`, whose path type widens to cover them.
3. **Intents are taken only on screen.** `compare` and `branches` read a global `Intent` store that one screen consumes. With a copy of the screen in every tab, the store would go to whichever copy reads it first. So a screen takes the intent only while it is focused (`useIntent`'s `on`), and the qibla request on the utilities page likewise. This keeps the intent shapes as they are; moving them into route params stays open if a second consumer appears.
4. **Singular screens.** `dangerouslySingular` now works per stack: in the array group each tab has its own copy. Tools that are singular today (`one(name)`), the book, and utilities stay singular inside each tab's stack. The `dangerouslySingular` list is written once and shared by every tab layout.
5. **Guards and tests.**
   - `e2e/featureMap.mjs` and its test, which check that tab folders match the array group, get updated.
   - The e2e specs that expect a tab switch change.
   - New e2e:
     - from the ayah page, open the mushaf and go back to the ayah page;
     - from the mushaf, open a tool, then go back to the same mushaf page;
     - a person link from the hadith tab keeps the hadith tab.
   - A feature-map rule (`e2e/featureRules.mjs`, «A page in every tab opens in the tab you are in») fails on a bare router call to a page in the array group.

## Risks

- **One audio bar:** a second `Reader` mounted at once (the tab's reader plus a pushed one). The shared audio player and the listening bar must show once (the «استمع» test checks one toolbar). The pushed reader's sheets, index and actions are its own state, which is fine.
- **Memory:** a full Reader in several tab stacks at once.
- **Deep links and `router.navigate` with anchor:** paths inside the array group must be written with their tab (`/(tabs)/${openTab}/…`), as `openInTab` does.
- **Web export:** the web export (`npm run phone`) must keep working for the routes that move.

# Quality metrics

The numbers each quality step started from and ended at. Each step appends rows. Leave old rows as they are, so the table
shows how the numbers changed over time.

`npm run quality:count` prints every count this table uses, so a recount is one command:

- code counts per area (product files, test files, comment lines, useEffect, timers, empty catches), with the app's
  `lib/` shown apart;
- the shrink-only lists and baselines, read from the files the guards themselves read (`shared/preserved.allow.ts`,
  `shared/onePager.allow.ts`, `shared/ownLabels.allow.ts`, `shared/sharedFirst.baseline.json`,
  `shared/quran/oneQuranText.baseline.json`, `e2e/featureCrawl.baseline.json`, `mobile/eslint-suppressions.json`);
- the feature map's counts and its rule breaks, from the same code that writes docs/feature-map.md.

`-- --lint` adds the app's lint results, `-- --complexity` the function complexity, `-- --all` both. Complexity is
measured, not enforced: cyclomatic is ESLint's own `complexity` rule, counted over its default limit of 20; cognitive is
SonarSource's `cognitive-complexity` (eslint-plugin-sonarjs), counted over Sonar's default of 15. Each lists the ten
highest functions.

The dashboard https://claude.ai/artifact/FzwNL6mmrNTBwbKqbkJy2S draws this table and the tables in [work.md](work.md).
What the pass taught, kept and failed: [lessons.md](lessons.md).

Counts are of product code: test files are left out. "Empty catch blocks" counts both `catch {}` and `.catch(() => {})`. "Comments" excludes lint and TypeScript directives
(`eslint-disable`, `@ts-expect-error`). At the 2026-11-28 baseline, all four parts held 13,461 comment lines in 8,656 comments.

| date | step | area | measure | before | after | note |
|---|---|---|---|---|---|---|
| 2026-11-28 | 1 lint for the app | app | files lint checks | 0 | 414 | `mobile/` was excluded from lint and had no config (test files included) |
| 2026-11-28 | 1 lint for the app | app | lint errors | 177 | 0 | the first run with Expo's defaults |
| 2026-11-28 | 1 lint for the app | app | lint warnings | 181 | 169 | 168 are React Compiler rules (step 7 makes them errors), 1 is a redeclared `Send` |
| 2026-11-28 | 1 lint for the app | app | hooks called after an early return | 2 | 0 | crash when a matrix cell goes from empty to filled |
| 2026-11-28 | 1 lint for the app | app | unused imports and variables | 34 | 0 | |
| 2026-11-28 | 1 lint for the app | app | wrong hook dependency lists | 8 | 0 | 3 fixed, 5 marked intentional with a directive |
| 2026-11-28 | 1 lint for the app | app | lint-off directives | 76 | 72 | 9 no longer needed and removed; 5 added where a dependency list is left short on purpose |
| 2026-11-28 | baseline | app | comment lines | 4477 | | AGENTS.md has said "leave clear code uncommented" since before this count; step 4 bans them by lint |
| 2026-11-28 | baseline | shared | comment lines | 3511 | | |
| 2026-11-28 | baseline | website | comment lines | 4443 | | |
| 2026-11-28 | baseline | scripts | comment lines | 1030 | | |
| 2026-11-28 | baseline | app | useEffect calls | 160 | | step 7 |
| 2026-11-28 | baseline | website | useEffect calls | 220 | | |
| 2026-11-28 | baseline | app | setTimeout / setInterval / requestAnimationFrame | 72 | | step 7 |
| 2026-11-28 | baseline | website | setTimeout / setInterval / requestAnimationFrame | 61 | | |
| 2026-11-28 | baseline | app | empty catch blocks | 21 | | step 2 |
| 2026-11-28 | baseline | shared | empty catch blocks | 10 | | step 2 |
| 2026-11-28 | baseline | website | empty catch blocks | 44 | | step 2 |
| 2026-11-28 | 2 errors show their cause | app | empty catch blocks | 21 | 0 | one was inside the video recorder's web page script, which lint does not read; it now sends a warning |
| 2026-11-28 | 2 errors show their cause | shared | empty catch blocks | 10 | 0 | |
| 2026-11-28 | 2 errors show their cause | app + shared | failures that dropped their reason | 14 | 0 | a refused storage save, adhan scheduling and permission, book download and open, party questions, location, audio download (each ayah and the pack), video font, share and recording, home card warm-up, screen preload |
| 2026-11-28 | 2 errors show their cause | app + shared | catches that recover without the error (judged expected) | 26 | 23 | parsing a saved value or a URL, reading storage; a failure here is an expected answer, not an error |
| 2026-11-28 | 2 errors show their cause | website | empty catch blocks | 44 | 44 | the website is paused; its turn comes when it returns |
| 2026-11-28 | 3 feature map | app | screens with a name on the map | 0 | 52 | every route file in `mobile/src/app`; a new one fails the test until it is named (#1247) |
| 2026-11-28 | 3 feature map | app | screens reachable from the tab bar | | 51 | all but `tree-sizes`, a developer tool |
| 2026-11-28 | 3 feature map | app | ways into a screen on the map | 59 | 339 | first written by hand; now every place in the code that opens a screen, 563 screen-to-screen pairs |
| 2026-11-28 | 3 feature map | app | sheets and menus found | 0 | 62 | 27 kinds |
| 2026-11-28 | 3 feature map | app | screens whose ayah menu has no «صفحة الآية» | 1 | | the mushaf; rule agreed by the owner |
| 2026-11-28 | 3 feature map | app | page searches that leave their page | 0 | | the tarajim search did before #1225; now a test fails if one does |
| 2026-11-28 | 3 feature map | app | single-thing pages linked one way only | 1 | | hadith → person (a long press on an ayah counts as a way to its page) |
| 2026-11-28 | 3 feature map | app | links into another tab without its first page under it | 79 | | `router.push` or `router.navigate` instead of `toTab`, mostly home feed and quiz cards into the tarajim tab |
| 2026-11-28 | 4 no comments | app | comment lines | 4477 | 20 | the 20 left are "see docs/… / see R00xx" pointers and `@vitest-environment` lines |
| 2026-11-28 | 4 no comments | shared | comment lines | 3511 | 62 | pointers, plus the header of each generated `.d.ts` data file |
| 2026-11-28 | 4 no comments | app + shared | comments turned into a doc or record pointer | 0 | 87 | a removed comment that named docs/… or R00xx kept only that name |
| 2026-11-28 | 4 no comments | website | comment lines | 4443 | 4443 | the website is paused; the rule reaches it when it returns |
| 2026-11-28 | 3 feature map, fixed | app | screens whose ayah menu has no «صفحة الآية» | 1 | 0 | the mushaf's long-press menu now offers it |
| 2026-11-28 | 3 feature map, fixed | app | single-thing pages linked one way only | 1 | 0 | a person's Sahih saying now opens its hadith page |
| 2026-11-28 | 3 feature map, fixed | app | links into another tab without its first page under it | 79 | 0 | `router.push` changed to `toTab` in the helpers and cards that open a page in another tab |
| 2026-11-28 | 7 no raw effects or timers | app (outside lib/) | useEffect calls | 145 | 138 | the 7 removed were a search waiting for typing to stop (3), a clock, a delayed warm-up, a loading flag and a timer cleanup; the 138 left are frozen in eslint-suppressions.json |
| 2026-11-28 | 7 no raw effects or timers | app (outside lib/) | setTimeout / setInterval / requestAnimationFrame | 51 | 40 | 5 copies of the same web scroll timer, 3 search delays, a clock, a delayed warm-up, a loading flag; the app clock in lib/prayer.ts moved to a hook too but lib/ is not counted here |
| 2026-11-28 | 7 no raw effects or timers | app | copies of the web scroll timer without cleanup on unmount | 4 | 0 | the compare pager, the hadith pager, the stories pages and the tools pages; the 40 frozen timers were not checked for this |
| 2026-11-28 | 7 no raw effects or timers | app | shared hooks replacing copies | 0 | 5 | useDebounced, useNow, useAfter, useDelayedFlag, useWebScrollEnd, with tests |
| 2026-11-28 | 7 no raw effects or timers | app | React Compiler findings | 168 | 166 | now errors; the 166 left are frozen in eslint-suppressions.json (set-state-in-effect 54, immutability 53, refs 50, preserve-manual-memoization 7, purity 1, use-memo 1) |
| 2026-11-28 | 7 no raw effects or timers | app | lint warnings | 169 | 0 | the compiler rules became errors and a type that shared its name with an icon (`Send`) was renamed |
| 2026-11-28 | 7 no raw effects or timers | app | files on the shrink-only list | 0 | 89 | |
| 2026-11-28 | 7, screens | app screens and routes | useEffect calls | 28 | 0 | `screens/` and `app/`; route params now go through `useAdjustOn` (state) and `useOnChange` (scroll, clearing the params) |
| 2026-11-28 | 7, screens | app screens and routes | setTimeout / requestAnimationFrame | 13 | 0 | moved to `useLater` |
| 2026-11-28 | 7, screens | app screens and routes | timers never cleared when the screen closed | 6 | 0 | the oaths retry and first scroll, the openings scroll, the home refresh spinner, the solo quiz build, the tree-size batches |
| 2026-11-28 | 7, screens | app | effects on the shrink-only list | 138 | 110 | |
| 2026-11-28 | 7, screens | app | timers on the shrink-only list | 40 | 27 | |
| 2026-11-28 | 7, screens | app | React Compiler findings | 166 | 151 | 15 set-state-in-effect went with the effects |
| 2026-11-28 | 7, screens | app | shared hooks | 5 | 9 | useAdjustOn, useOnChange, useLoaded, useLater, with tests |
| 2026-11-28 | 8 scripts lint | scripts | comment lines | 1030 | 54 | 740 comments removed; the 54 lines left are "see docs/… / R00xx" pointers. `npm run lint` now checks `scripts/` |
| 2026-11-28 | 8 scripts lint | scripts | empty catch blocks | 1 | 0 | a download-size retry that dropped every error; it now keeps the last one as the cause |
| 2026-11-28 | 8 scripts lint | scripts | lint errors | 8 | 0 | 5 unused (cleared by allowing `_` names and unused caught errors, as the app does), 1 empty catch (counted twice), 1 expression used as a statement |
| 2026-11-28 | 9 import rules | app | imports of a screen from outside app/ | 22 | 11 | 11 hadith-link and view imports fixed by moving 4 helpers to lib/ways.ts and 2 views to components/; the 11 left are feed and quiz views |
| 2026-11-28 | 9 import rules | app | ui/ imports of features or pages | 3 | 3 | the logo and the settings sheet; frozen |
| 2026-11-28 | 9 import rules | shared | imports from outside shared/ | 0 | 0 | the rule now guards it; it was a written rule only |
| 2026-11-28 | 9 import rules | app | imports of the website's code | 0 | 0 | the rule now guards it |
| 2026-11-28 | 7, ui and small components | app ui/ | useEffect / useLayoutEffect calls | 19 | 0 | animations, scrolls and the card's lifted row and source line |
| 2026-11-28 | 7, ui and small components | app components (12 files) | useEffect calls / timers | 11 / 2 | 0 / 0 | the reminder checks, two book reads, the Skia load on web, the video frame's listener, two handler timers |
| 2026-11-28 | 7, ui and small components | app | effects on the shrink-only list | 110 | 80 | |
| 2026-11-28 | 7, ui and small components | app | timers on the shrink-only list | 27 | 25 | |
| 2026-11-28 | 7, ui and small components | app | React Compiler findings | 151 | 143 | 8 set-state-in-effect went with the effects |
| 2026-11-28 | 7, ui and small components | app | shared hooks | 9 | 12 | useOnLeave, useWindowEvent, useLiftInto |
| 2026-11-28 | 7, ui and small components | app | effects replaced by the event handler itself | 0 | 1 | the compare card's double-tap pop animates in the tap, with no state in between |
| 2026-11-28 | 7, components batch 3a | app components (20 files) | useEffect / useLayoutEffect calls / timers | 32 / 11 | 0 / 0 | compare, reader, notes, quiz tree, scenes, tour, share pages, recite |
| 2026-11-28 | 7, components batch 3a | app | effects on the shrink-only list | 80 | 48 | |
| 2026-11-28 | 7, components batch 3a | app | timers on the shrink-only list | 25 | 14 | |
| 2026-11-28 | 7, components batch 3a | app | React Compiler findings | 143 | 132 | 10 set-state-in-effect and 1 refs went with the effects |
| 2026-11-28 | 7, components batch 3a | app | shared hooks | 12 | 13 | useBeforePaint, for the reader's page offset and zoom |
| 2026-11-28 | 7, components batch 3b | app components (8 files) | useEffect / useLayoutEffect calls / timers | 48 / 14 | 0 / 0 | the home feed, tree pager, reader, app shell, matrix card, share sheet, tools page, read-along |
| 2026-11-28 | 7, components batch 3b | app | effects on the shrink-only list | 48 | 0 | |
| 2026-11-28 | 7, components batch 3b | app | timers on the shrink-only list | 14 | 0 | the feed's idle warm-up moved to `lib/idle.ts`, the prayer card's clock to `useNow` and `useForeground` |
| 2026-11-28 | 7, components batch 3b | app | React Compiler findings | 132 | 117 | 15 set-state-in-effect went with the effects; the 6 left are in lib/ |
| 2026-11-28 | 7, components batch 3b | app | shared hooks | 13 | 15 | useWhileOpen (start on open, stop on close, restart on change), useLatestRun (drop a late answer) |
| 2026-11-28 | 7, lib leftovers | app lib/ (6 files) | React Compiler set-state-in-effect findings | 6 | 0 | the keyboard height and compass heading reset in the effect's cleanup; the party's offline status and a closed keyboard are derived; the reader books and Sahih texts load through `useLoaded`; the write boxes reset through `useAdjustOn` |
| 2026-11-28 | 7, final | app | effects / timers / set-state-in-effect on the shrink-only list | 138 / 40 / 31 | 0 / 0 / 0 | step 7 is finished; the list holds only the compiler's refs, immutability, memoization and purity findings and the import rules |
| 2026-11-28 | 7, final | app | React Compiler findings | 166 | 111 | |
| 2026-11-28 | every-word tests | shared | ayat checked word for word against a second copy (Quranic Arabic Corpus) | 0 | 6236 | 77,430 page words. Before this, no test compared the page text with a copy made apart from it |
| 2026-11-28 | every-word tests | shared | ayat whose words differ from the corpus (dropped or added) | | 0 | |
| 2026-11-28 | every-word tests | shared | ayat whose letters differ from the corpus | | 2 | 12:39 and 12:41, KFGQPC «يَٰصَٰحِبَيِ» against Tanzil «يَٰصَىٰحِبَىِ». Reported. The printed page settles it |
| 2026-11-28 | every-word tests | shared | Forty records from the Sahihayn checked against the Sahih text | 0 | 93 | 1 differs: Muslim 1733 route ٧٠ runs on into the next route in data/hadith/sahih. Reported for the data week |
| 2026-11-28 | every-word tests | shared | sira-story reports checked against their hadith | 0 | 358 | 0 differ. 256 drawn moments also checked speaker by speaker |
| 2026-11-28 | every-word tests | shared | reader-book pages checked for every character once and in order | 0 | 6897 | six books, 0 differ |
| 2026-11-28 | every-word tests | shared | ways a dropped word slipped past the new tests, found in review | 14 | 0 | two reviewers, then a second cycle. See examples.md |
| 2026-11-29 | every-word tests | shared | ayat checked word for word and letter for letter against the King Fahd Complex's own file (hafsData_v18) | 0 | 6236 | 0 differ. This replaces the check against the Quranic Arabic Corpus (owner: compare with our own source, the Complex) |
| 2026-11-30 | 10 text contrast | app | colours written in code outside the palette | 7 | 0 | shadows, scrims and the qibla drawing moved to `SHADE` and `QIBLA_ART` in lib/palette.ts. `quality/palette-colours` now fails on a new one |
| 2026-11-30 | 10 text contrast | app | text styles using a palette colour that is not a text colour | 3 | 0 | tree-pager tag chips used paper on a coloured fill and now use `onAccent`; the compare card's neighbour words are muted; the branch tree's faint letters are muted (ink on a band) |
| 2026-11-30 | 10 text contrast | app | text and background pairs below WCAG 1.4.3 (4.5:1) | 52 | 0 | bands made soft in light and deep in dark so the ink reads on them; ayah numbers on a band are ink; two light tones and the Rahman scene's text tones darkened a step. palette.test.ts has no exception list |
| 2026-11-30 | 10 text contrast | app | words told apart by text colour alone (WCAG G183) | 34 | 0 | word marks are bands behind ink words (owner 2026-12-01): blue same word, olive other spelling, purple root, yellow highlight, deeper yellow the chosen word, rose forgotten. See contrast.md |
| 2026-11-30 | one kind of ayah section | app | ayah page sections drawn with the feature's own view | 2 of 10 | 10 of 10 | tafsir, words, i'rab, balagha, readings, compare, opening, oath, prophet story, sira. Trees, people and topics stay a line that opens their page (the trees pager is taller than the card's cap). `oneAyahSection.test.ts` fails if the page draws book text itself (#1293–#1298) |
| 2026-11-30 | one kind of ayah section | app | places that decide an ayah's sections | 2 | 1 | the ayah page and the Home saved-ayah line each called `ayahSections` with their own books; now both use `useAyahSections` |
| 2026-11-30 | one kind of ayah section | app | sections that missed a book of their kind | 2 | 0 | i'rab skipped al-'Ukbari (13 ayat had only his words, e.g. al-Baqarah 1); the saved-ayah line skipped al-Zamakhshari |
| 2026-11-30 | one kind of ayah section | app | second drawings of a feature's text (Home feed and quiz hint) | 4 | 0 | the feed's tafsir, i'rab and balagha cards and the quiz's tafsir hint now draw the sheets' views; the same guard reads them. The balagha card shows first the paragraph al-Suyuti surely cites on the ayah, as the sheet and page now do |
| 2026-11-30 | one kind of ayah section | app | text lines cut by a hidden `numberOfLines` on the ayah page | 7 | 0 | a section is capped at 2/3 of the screen with a fade, and «افتح» shows when the view is cut |
| 2026-12-01 | data pipeline step 2 | data | outside downloads pinned in one lock file | 0 | 54 | `data/inputs.lock.json`, read through one module (#1303) |
| 2026-12-01 | 10 text contrast | app | screens that take a band or mark colour from the palette themselves | | 0 | marked words join their bands by construction; `bandColours.test.ts` fails a screen that does (#1302) |
| 2026-12-02 | data pipeline steps 3 to 5 | data | Sahihayn differences against the second witness without a recorded decision (fix or kept) | | 0 | diffed word by word and then vowel by vowel; each fix is tested in the built text (#1306, #1311, #1312) |
| 2026-12-02 | data pipeline steps 3 to 5 | data | model record kinds declared as zod schemas, every link checked in a throwaway SQLite database | 0 | all | (#1314, #1315); the Forty's build records what it is built from and a test fails when it is stale (#1316, pilot) |
| 2026-12-02 | one entry per shared thing | app | files that build a hadith's chips, isnad and bubbles outside `HadithScene` | | 0 | one allowed with its reason (the story page names speakers above the card); `oneScene.test.ts` (#1329) |
| 2026-12-03 | one entry per shared thing | app | sheets left open when a link in them opens a page | | 0 | `routeLeaf.test.tsx` (#1330) |
| 2026-12-04 | no words of ours | app | «قال فلان:» labels of our own over a book's words | | 0 | `ownLabels.test.ts`; 3 files still wait for the owner, on a list that only shrinks (#1337, #1366) |
| 2026-12-04 | Preserved, stage 1 | app | screens still drawing a book's words from a plain string | | 4 | shrink-only list in `preserved.test.ts`; Ibn Qutaybah, al-Raghib, then Mukhtar al-Sihah and Maqayis al-Lugha go through `Preserved` and are checked entry by entry, whole (#1368, #1397, #1399) |
| 2026-12-04 | Preserved, stage 1 | app | files still reading a book's data file directly | | 18 | same list; the next stages move them |
| 2026-12-04 | one pager | app | hand-made page-to-page swipes left to move to `ui/Pager` | | 7 | `onePager.test.ts`, each with its reason; the quiz, the ayah sheet and the sira stories moved first (#1384, #1387, #1377, #1388) |
| 2026-12-05 | 10 text contrast | app | wine fills without a 3:1 edge from the surface under them (WCAG 1.4.11) | | 0 | dark-mode fills are deep wine with white text and a 1pt accent edge; `palette.test.ts` checks every palette (#1409, #1411) |
| 2026-12-05 | recount | app | React Compiler findings | 104 | 95 | 104 on 2026-11-30 (d781105). Down: refs 48 to 47, immutability 47 to 44, preserve-manual-memoization 7 to 2 (#1337, #1339, #1360). Left: refs 47, immutability 44, memoization 2, purity 1, use-memo 1 |
| 2026-12-05 | recount | app | lint errors / warnings | 0 / 0 | 0 / 0 | |
| 2026-12-05 | recount | app | import-rule findings on the shrink-only list | 13 | 13 | feed and quiz views imported from screen files 10 (HomeFeed 4, QuizLook 6), ui/ imports of features or pages 3 |
| 2026-12-05 | recount | app | comment lines | 20 | 35 | all 15 new ones are "see docs/… / R00xx" pointers |
| 2026-12-05 | recount | shared | comment lines | 63 | 74 | pointers and two generated-file headers (`npm run lexicon:…`) |
| 2026-12-05 | recount | scripts | comment lines | 55 | 71 | pointers, mostly to the data pipeline plan |
| 2026-12-05 | recount | app / shared / scripts | product files | 418 / 266 / 98 | 454 / 279 / 115 | for scale: the counts above grew with this much new code |
| 2026-12-05 | recount | app (outside lib/) | useEffect / timers | 0 / 0 | 0 / 0 | the 33 useEffect and 31 timers `quality:count` reports for the app all sit in lib/, mostly the shared hooks |
| 2026-12-05 | compiler, animated values | app | React Compiler findings | 95 | 57 | 326 shared value reads and writes through `get()` and `set()`, as Reanimated documents for the compiler; 38 immutability findings gone (#1414) |
| 2026-12-05 | compiler, refs | app | React Compiler findings | 57 | 0 | refs read or written while rendering 47, Reader's order 2, memoization 2, purity 1, use-memo 1, and the 4 left in Reader. The shrink-only list holds no compiler rule now |
| 2026-12-05 | compiler, refs | app | shared hooks | | +2 | `useLatest` (the latest value for a callback made once) and `useCarried` (a value built from its last value), with tests |
| 2026-12-05 | compiler, refs | app | props nobody called | 1 | 0 | `WordView`'s `toTop`: set on every render, never called |
| 2026-12-05 | views out of screens | app | imports of a screen from outside app/ | 10 | 0 | the feed and quiz cards' views moved to components/: PersonView, NasabTree, BookShelf, TuhfaVerse, FortyHadith, StoryView, BattleView |
| 2026-12-05 | views out of screens | app | ui/ imports of features or pages | 3 | 0 | the logo moved to ui/; TopBar takes `onSettings` and the home page holds the settings sheet |
| 2026-12-05 | views out of screens | app | entries on the shrink-only list (`mobile/eslint-suppressions.json`) | 13 | 0 | the list is empty: every lint rule in the app now holds everywhere |
| 2026-12-07 | recount | app | lint errors / warnings | 0 / 0 | 0 / 0 | 528 files checked (`src` and `scripts` in `mobile/`) |
| 2026-12-07 | recount | app | React Compiler findings | 0 | 0 | |
| 2026-12-07 | recount | app | entries on the shrink-only list (`mobile/eslint-suppressions.json`) | 0 | 0 | still empty two days later |
| 2026-12-07 | recount | app (outside lib/) | useEffect / timers | 0 / 0 | 0 / 0 | the 35 useEffect and 32 timers `quality:count` reports for the app all sit in lib/ |
| 2026-12-07 | recount | app | comment lines | 35 | 35 | all "see docs/… / R00xx" pointers |
| 2026-12-07 | recount | shared | comment lines | 74 | 75 | one more pointer |
| 2026-12-07 | recount | scripts | comment lines | 71 | 71 | |
| 2026-12-07 | recount | app / shared / scripts | product files | 454 / 279 / 115 | 482 / 288 / 116 | for scale |
| 2026-12-07 | recount | app | controls drawn outside `ui/` (`sharedFirst.baseline.json`) | 92 | 89 | in 35 files; boxes stay 64 in 27 files. Baseline of 2026-12-05 against today's |
| 2026-12-07 | Preserved, stages to #1485 | app | screens still drawing a book's words from a plain string | 4 | 1 | `QuizChoice`; 4 was the 2026-12-04 count |
| 2026-12-07 | Preserved, stages to #1485 | app | files still reading a book's data file directly | 18 | 16 | |
| 2026-12-07 | Preserved, stages to #1485 | app | files drawing a Sahih route from a string | 3 | 0 | `components/Sahih.tsx`, `screens/hadith.tsx` and `screens/hadithSahih.tsx` (#1477 to #1485) |
| 2026-12-07 | Preserved, stages to #1485 | shared | files passing a book's quote on as a plain string | | 6 | a check added in these stages; its list only shrinks |
| 2026-12-07 | recount | app | hand-made page-to-page swipes left to move to `ui/Pager` | 7 | 7 | none moved since 2026-12-04 |
| 2026-12-07 | recount | app | files whose «قال فلان:» waits for the owner | 3 | 3 | |
| 2026-12-07 | recount | app + shared | Quran text drawn outside the Quran module (`oneQuranText.baseline.json`) | | 8 | 15 with the frozen website; unchanged since at least 2026-12-05 |
| 2026-12-07 | recount | app + shared | test files | 282 | 287 | the website's left out; 2026-12-05 against today |
| 2026-12-07 | recount | website | comment lines | 4443 | 4492 | the website is frozen, yet 49 comment lines came in with shared changes since 2026-11-28 |
| 2026-12-07 | one recount command | all | sources of counts in this table read by hand (lists, baselines, the feature map) | 7 | 0 | `quality:count` now prints them; the lists moved out of `preserved.test.ts` and `ownLabels.test.ts` into `.allow.ts` files that the tests and the count both read |
| 2026-12-07 | one recount command | app | screens with a name on the feature map | 52 | 60 | 52 was 2026-11-28; every route file is on the map |
| 2026-12-07 | one recount command | app | ways into a screen found in the code / screen-to-screen pairs | 339 / 563 | 371 / 572 | 2026-11-28 against today |
| 2026-12-07 | one recount command | app | sheets and menus found | 62 | 61 | 27 kinds, as before |
| 2026-12-07 | function complexity | app / shared / scripts | functions measured | | 6206 / 4443 / 1401 | test files left out. Measured only; a limit is the owner's call |
| 2026-12-07 | function complexity | app / shared / scripts | functions over cyclomatic 20 (ESLint default) | | 57 / 9 / 13 | highest: `Reader.tsx:95` 139, `QuizChoice.tsx:80` 120, `shared/party/rules.ts:164` 73 |
| 2026-12-07 | function complexity | app / shared / scripts | functions over cognitive 15 (Sonar default) | | 62 / 32 / 38 | highest: `scripts/data/projectCatalog.ts:228` 92, `shared/party/rules.ts:164` 84, `screens/quiz/party/code.tsx:329` 81 |
| 2026-12-07 | website tests off main | all | test files `main`'s CI runs | 607 | 358 | the 249 left out run on `release-2`; `node scripts/ci/testScope.mjs` recounts |
| 2026-12-07 | website tests off main | all | tests `main`'s CI runs | 7299 | 5488 | 1811 website tests left out, after 36 cases that checked only shared code moved next to it in `shared/` (plus one new `shared/infoPages.test.ts`); 1 skipped in both |
| 2026-12-07 | website tests off main | all | test run time, cloud container with 4 cores (s) | 330 | 207 | `npm test` against `npm run test:app`; GitHub's `npm test` step took 243 to 433 s on 2026-12-07 |
| 2026-12-07 | website tests off main | all | type check time, same container (s) | 58 | 42 | `npx tsc --noEmit` against `npm run typecheck:app`, which checks the 59 `src/` tests `main` still runs |
| 2026-12-07 | website tests off main | all | lint time without cache, same container (s) | 23 | 15 | `npm run lint` against `npm run lint:app`; the 79 `src/` files the app and data pipeline import, and the 59 `src/` tests `main` still runs, stay linted |

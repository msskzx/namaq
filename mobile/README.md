# Namaq phone app

The phone app is an Expo (React Native) app in this folder. The website stays in `src/`. Both use the pure logic and data in `../shared/`.

## Phone content

From the repository root run `npm run graph:ingest` and `npm run graph:build -- --target=phone --offline` before starting Expo.
Restart Metro when the file changes. [Build and verification](../scripts/graph/APP.md)
covers the SQLite checks. The app opens the database through `src/lib/phoneDb.native.ts`
on a device and `src/lib/phoneDb.ts` on the web. The [loader](src/lib/installContent.ts)
uses the [readers](src/lib/graph/) to supply shared modules with content.

Metro packages the SQLite file as a gzip archive (`namaq.dbz`) for iOS and Android.
The native app unpacks a new database into a temporary file and checks its size and
SHA-256 before installing it. It keeps the previous database until the new one opens.
An offline restart reuses the installed file. The web export reads `namaq.db` directly.

## Layout

- `src/app/` holds the screens (Expo Router). `(tabs)/` holds one page stack per tab: `(home)`, `(quran)`, `(hadith)`, `(tarajim)`, `(scenes)`, the mushaf `(read)`, the library `(library)` and `(quizzes)`; the last three have no button of their own and light the one named in `LIT_BY`. A page opened from many tabs (the ayah page, a prophet's story) lives in `(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)/` and opens inside the tab the person is in (`openAyahPage`, `openProphetStory` in `src/lib/ways.ts`), so the tab bar stays and back returns there. Only pages that fill the screen on purpose cover the bar (owner, 2026-11-29; `e2e/featureMap.test.ts` checks it): a scene sits in the root stack, and a quiz in progress and the group room stay in the quizzes stack, where the bar hides itself (`HIDES_BAR` in `src/lib/tabGroups.ts`), so a page opened from them opens over them. On iPhone a swipe from the right edge goes back with the page before peeking under it (`src/lib/stackOptions.ts`).
- The quizzes live in `src/app/(tabs)/(quizzes)/quiz/`: `solo.tsx` (setup), `play.tsx` (a solo quiz, built on the device from the bundled trees and kept in storage until it ends), `party/index.tsx` (start or join) and `party/[code].tsx` (the room).
- `src/components/` holds the app's own views. `BranchTree.tsx` draws a tree with plain views, side or top down, and takes `around` for the surrounding ayat. `TreeCard.tsx` handles pinch zoom and one-finger moves and picks the direction. `MatrixCard.tsx` draws the matrix view. `TreePager.tsx` holds the row of cards, the saved place, the bookmark row and the growth studio. `FilterSheet.tsx` and `BranchSearch.tsx` are the branches tab's filter sheet and search.
- `Studio.tsx` has the growth studio's controls. `VideoSheet.tsx` records a growing tree in a web view (`VideoFrame.tsx`) and shares the video. The recorder page and its drawing code are in `src/lib/scene.ts`.
- `src/components/ComparePager.tsx` holds the surah pairs side by side (a paged list), `CompareCard.tsx` one card with its read-along studio, `CompareSheet.tsx` the pair list as a bottom sheet. `PageVideo.tsx` shares a pair page (its ticked cards) as one video; the recorder page and the video's timing are shared with the website in `shared/video/`. The cards come from `shared/data/quran/compareCards.js`, built by the website's `npm run graph:build -- --artifact=quran:compare-cards`.
- `src/components/Reader.tsx` is the mushaf tab: `ReaderPager.tsx` swipes the 604 pages, `MushafPageView.tsx` draws one page and fits its lines (measured once per page at a base size), `ReaderSheets.tsx` has the index/search sheet and the touch settings. The pages come from `shared/data/quran/mushaf/` through `require.context` in `src/lib/mushaf.ts`; recite steps for one page are in `src/lib/recitePage.ts`.
- `src/components/prophets/` holds the prophets' stories: `ProphetPage.tsx` is the page `/prophets/[slug]`, `ProphetScenes.tsx` the scenes that fill the screen, and `pictures.ts` their pictures. The words come from `shared/quran/prophets/told.ts`, the ayat from the bundled Quran. `docs/plans/prophet-stories.md` says how to add a story.
- `src/components/Utilities.tsx` is the utilities tab's body: prayer times, the qibla compass and the Hijri month, switched by three icons. The times come from the adhan library through `src/lib/prayer.ts` (the place, compass heading and clock) and `shared/prayer.ts` (methods, cities, the Hijri month). Why the settings differ from adhan's defaults is in `docs/prayer-times.md`. The website's copy is `src/components/utilities/Utilities.tsx`.
- `TabBar.tsx` is the bottom tab bar. Pages that scroll up and down pass `useShrinkOnScroll()` (`src/lib/chrome.ts`) as their `onScroll`, and the bar gets a little smaller while they scroll down (rules in `src/lib/scrollShrink.ts`). `TopBar.tsx` shows the settings gear only when given `settings` (the homepage), and with `hideOnScroll` slides away at the same moment.
- `src/lib/` holds app logic. `branchList.ts` builds the list of trees from the filters, search and saved trees. `growth.ts` and `growPlayer.ts` plan and play the growth. `settings.ts` keeps the tab's switches. The tests next to them run in the website's `npm test`, or only the app's and shared tests with `npm test` here (about 30 s), so files in `src/lib/` import each other with relative paths (`@/` points to the website there).
- `metro.config.js` lets the bundler read `../shared`. Code there imports no packages.
- The folder is `mobile/` and not `app/`, because Next.js would take a root `app/` folder as the website's routes.

## SQLite on the web

The phone's SQLite has full-text search (FTS5), and the web build inside `expo-sqlite` does not. The UI tests and
`npm run phone` run the app on the web, so the shared search needs it there too. `assets/wa-sqlite-fts5.wasm` is
`expo-sqlite`'s own web build with FTS5 added. Only `src/lib/phoneDb.ts`, the web's way to open the database, loads
it, so it is not in the phone's app.

`node scripts/web-sqlite.mjs` builds it, in about 2 minutes. It first builds Expo's file without FTS5 and stops if the
result is not the same, byte for byte. After an `expo-sqlite` update, `src/lib/webSqlite.test.ts` fails when the file
no longer fits. Change the revision or the compiler at the top of the script, then run it again.

The dictionaries and the hadith scenes are read while a page draws. On the web that read waits for a worker, and
`expo-sqlite` gives up after a million `Atomics.pause()` calls, about 50 ms in Chrome. On a busy machine the worker
takes longer, the read throws «Sync operation timeout», and React draws again and reports error 520. `phoneDb.ts`
removes `Atomics.pause`, so `expo-sqlite` uses its other wait, which lasts seconds. A phone has no worker and no such limit.

## Tree sizes

A tree opens sideways or top down, whichever fits the screen bigger. The app reads each tree's size both ways from `src/lib/treeSizes.json`, so it never has to draw a tree twice before showing it. A tree a filter cuts down is shown sideways at once, measured both ways out of sight, and its size kept on the phone. After changing how trees are drawn or which trees exist, run `npm run tree-sizes` (needs Playwright); a test fails when a tree has no size.

## Run

```bash
cd mobile
npm ci
npx expo start        # open in Expo Go on a phone on the same network
npm run typecheck
npx expo export --platform web   # a web build of the app, used to check screens in a browser
```

The party quiz talks to the same Cloudflare worker as the website, `https://namaq.msskzx.workers.dev`. A published build (the `trial` updates and store builds) uses that address unless the build sets `EXPO_PUBLIC_PARTY_URL`; the dev server uses a local worker on `http://localhost:8787` (`npm run dev` in `party/`).

The phone keeps its state (bookmarks, the open tree and its zoom) in `expo-sqlite/kv-store`. The web build keeps it in localStorage.

## Publish to Expo Go

Needs `EXPO_TOKEN` in the environment. The first time, `npx eas-cli@latest init` links the project and writes its id into `app.json`. Then:

```bash
npx eas-cli@latest update --branch trial --environment production --message "..."
```

The command prints a link and QR code that Expo Go opens.

## Build for the stores

Build the phone database first (the two root commands at the top), so the upload carries the current texts. Then, from `mobile/`:

```bash
npx eas-cli@latest build --platform android --profile production --non-interactive --no-wait
```

Store builds, the ones on the `production` channel, leave out the three children's games (`src/lib/games.ts`). The store form gives the app's ages as 13 and up, and the games are for small children. Every other build has them.

Before a store build, start the "ios compile" workflow on GitHub. It compiles the iPhone app without signing it, so a library that no longer builds doesn't use up one of Expo's 15 monthly builds.

### Quick fixes without a store build

Texts, screens, quizzes and data can reach installed store apps without a new build. Start the "quick fix" workflow on GitHub, once for each platform, and only when the owner says so. Everything merged to the chosen branch goes with it, so try it in Expo Go first. The workflow runs the typecheck but no tests, so start it only on a commit whose checks passed on GitHub.

`app.config.js` gives store builds (`STORE_RELEASE`, set in `eas.json`) a runtime version made from the native code. A phone takes a quick fix only when its build has the same native code, and the workflow stops when no store build does. The `scripts` in `package.json` count as native code here: after a change to them, fixes need a new store build. Expo Go needs the SDK version instead, so every other build keeps it.

Expo's build machine has 16 GB of memory, and one Skia file needs 2.6 GB to compile. So the Android build runs one Gradle worker (`eas.json`), and `patches/@shopify+react-native-skia` compiles Skia's files one at a time.

The iPhone build takes ONNX Runtime, the voice recognition library, from Microsoft's NuGet package. Their own download server, `download.onnxruntime.ai`, has [a broken certificate](https://github.com/microsoft/onnxruntime/issues/34408), so CocoaPods refuses it. `plugins/withOnnxPod.js` points the Podfile at `plugins/onnxruntime-c.podspec.json`, which is Microsoft's podspec with only the source changed. Its version must equal `onnxruntime-react-native` in `package-lock.json`. When the server works again, delete both files and the line in `app.json`.

`.easignore` in the repository root lists what the upload holds: `mobile/`, `shared/` and `.cache/graph/phone/namaq.db`. It replaces `.gitignore` for these builds. A new folder that the app imports from must be added there. `npx eas-cli@latest build:inspect --platform android --profile production --stage archive --output <folder>` shows the upload without building.

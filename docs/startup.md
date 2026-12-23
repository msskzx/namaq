# How the app starts

The phone opens one read-only SQLite database and reads it in two steps
([appData.ts](../mobile/src/lib/appData.ts), [installContent.ts](../mobile/src/lib/installContent.ts)):

1. `loadFirstScreen()` runs under the loading screen. It opens the database and reads the mushaf pages and each
   ayah's record, which are all the home page needs to show its top and the mushaf card.
2. `loadAppData()` reads the biographies, the Quran study data, the book directory and the history while home is
   already on the screen.

[WhenRead](../mobile/src/components/WhenRead.tsx) shows the loading dots until the second step ends. The home feed and
every page made with [lazyScreen](../mobile/src/lib/lazyScreen.ts) sit inside it, so they can read any content as they
draw. Code outside it, and code that runs when a module loads on the way to home, may use only what step 1 reads;
anything else throws «has not opened».

The feed draws its first cards, then works out the rest of the round in idle time. The day's tree is the slowest part,
because it needs the whole list of trees.

A quiz reads its pool when it first needs it. Sahih reports and dictionary entries open on demand. If a reader fails,
the page shows the error, and its retry button reads again.

In a release build, routes load only when they are shown, and `mobile/src/app/_layout.tsx` shows them only after
`loadFirstScreen()` finishes, under the loading screen.

In development (`npx expo start`), expo-router loads every route file once before the root layout runs, to check that
each has a default export (`validateRouteTreeExports` in expo-router's `getRoutesCore.js`). Almost every route reaches a
module that reads data when it loads, so the app crashed on launch from the dev server (2026-12-12). The app's entry,
`mobile/index.ts`, renders `mobile/src/Root.tsx`, which in development waits for `loadAppData()` before it renders
expo-router at all; in a release build it renders expo-router at once. `loadAppData()` shares one promise between the two calls.

`mobile/index.ts` and `Root.tsx` import from `expo-router/build/` (`renderRootComponent`, `qualified-entry`), which is
not expo-router's public API. When Expo SDK or expo-router is upgraded, check that these paths still exist and that the
app still launches from the dev server.

## Timing a start-up on the phone

Settings › «زمن الفتح» (hidden in the store build, [storeBuild](../mobile/src/lib/storeBuild.ts)) shows how long the database took to open, how long each reader took,
when home was drawn and when the first feed appeared. Tap «انسخ» to copy the report. See [startupTiming](../shared/startupTiming.ts).

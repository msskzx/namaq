# How the app starts

The phone opens one read-only SQLite database. [loadAppData](../mobile/src/lib/appData.ts) opens it
under the loading screen, then loads [the readers](../mobile/src/lib/installContent.ts). They prepare the
biographies, Quran, book directory and history. A quiz reads its pool when it first needs it. Sahih reports
and dictionary entries open on demand. If a reader fails, the next start retries the load.

In a release build, routes load only when they are shown, and `mobile/src/app/_layout.tsx` shows them only after
`loadAppData()` finishes, under the loading screen.

In development (`npx expo start`), expo-router loads every route file once before the root layout runs, to check that
each has a default export (`validateRouteTreeExports` in expo-router's `getRoutesCore.js`). Almost every route reaches a
module that reads data when it loads, so the app crashed on launch from the dev server (2026-12-12). The app's entry,
`mobile/index.ts`, renders `mobile/src/Root.tsx`, which in development waits for `loadAppData()` before it renders
expo-router at all; in a release build it renders expo-router at once. `loadAppData()` shares one promise between the two calls.

`mobile/index.ts` and `Root.tsx` import from `expo-router/build/` (`renderRootComponent`, `qualified-entry`), which is
not expo-router's public API. When Expo SDK or expo-router is upgraded, check that these paths still exist and that the
app still launches from the dev server.

## Timing a start-up on the phone

Settings › «زمن الفتح» shows how long the database took to open, how long each reader took
and when the first feed appeared. Tap «انسخ» to copy the report. See [startupTiming](../shared/startupTiming.ts).

# How the app starts

The phone app reads its large data files (`mobile/src/lib/appData.ts`, `FILES`) as assets before any screen that uses
them is built: `loadAppData()` reads each one and hands it to `shared/appData.ts`, and `dataOf(file)` returns it.
Readers call `dataOf` inside a function, on first use, and keep what they build from it with `once` (`shared/once.ts`), so the
timing log below shows when a screen really needs a file. Nothing may read data before `loadAppData()` has finished;
`dataOf` throws «a data file was read before mobile/src/lib/appData.ts loaded it» if one does.

In a release build, routes load only when they are shown, and `mobile/src/app/_layout.tsx` shows them only after
`loadAppData()` finishes, under the loading screen.

In development (`npx expo start`), expo-router loads every route file once before the root layout runs, to check that
each has a default export (`validateRouteTreeExports` in expo-router's `getRoutesCore.js`). Almost every route reaches a
module that reads data when it loads, so the app crashed on launch from the dev server (2026-12-12). The app's entry,
`mobile/index.ts`, renders `mobile/src/Root.tsx`, which in development waits for `loadAppData()` before it renders
expo-router at all; in a release build it renders expo-router at once. `loadAppData()` reads the files once, so the root
layout's own call then finds them ready.

`mobile/index.ts` and `Root.tsx` import from `expo-router/build/` (`renderRootComponent`, `qualified-entry`), which is
not expo-router's public API. When Expo SDK or expo-router is upgraded, check that these paths still exist and that the
app still launches from the dev server.

## Timing a start-up on the phone

Settings › «زمن الفتح» lists, in milliseconds since the app's code started: each data file's read and parse, when the
code finished loading, when the first screen's feed was laid out, when the phone database opened, and the first use of
each data file (which shows what the first screen reads). «انسخ» copies the whole report. The marks come from
`shared/startupTiming.ts`; this is the measurement step 9 of the data plan compares against. It goes once step 9 is done.

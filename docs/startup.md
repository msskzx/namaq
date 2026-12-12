# How the app starts

The phone app reads its large data files (`mobile/src/lib/appData.ts`, `FILES`) as assets before any screen that uses
them is built: `loadAppData()` reads each one and hands it to `shared/appData.ts`, and `dataOf(file)` returns it.
Many modules call `dataOf` when they load, so a module that reads data must not load before `loadAppData()` has finished;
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

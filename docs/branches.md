# Branches

| Branch | Holds | Ships |
| --- | --- | --- |
| `main` | Release 1: fixes, design polish and search only (feature freeze since 2026-11-24). | Every merge publishes to Expo. |
| `release-2` | New features and deferred work that is not in release 1. | Nothing until release 2. |

Rules:

- A pull request for release 1 targets `main`. A pull request for a new feature or deferred work targets `release-2`.
- Never merge `release-2` into `main` before release 2. A release-2 change must not reach `main`, because `main` publishes to Expo.
- Merge `main` into `release-2` regularly (after each batch of release-1 fixes), so release 2 starts from the fixed app.
- The release plan and the list of release-2 items: [docs/release-plan.md](release-plan.md).

On `release-2` so far:

- Ibn Rajab's eight hadith added to the Forty («زوائد ابن رجب»), which #1216 hid on `main`.
- The Fath al-Bari sharh pilot (owner 2026-12-06): Ibn Hajar's pages on the Jibril hadith (unit `fath-iman-50`, reader `unitSharh` in `shared/hadith/reportText.ts`, last changed in #1465), the «ما قاله ابن حجر عن هذا الحديث» section on al-Bukhari's Jibril page, and the «الواقعة نفسها» sections that quote Fath al-Bari. It was a pilot on one hadith and is not done for all hadith, so `main` hides it through `LATER_BOOKS` in `mobile/src/lib/later.ts`. On `release-2` that list stays empty: the first sync after this change must set it to `[]` (git takes main's filled list without a conflict, because release-2 has no such line yet) and add an "on release-2" test that the Fath unit reaches the phone.
- «من أخرجه؟» quiz (owner 2026-12-06), which #1461 took off `main`.
- The prophet stories page «قصص الأنبياء» (owner 2026-12-08): the page and its Quran tab tile, the «prophets» and «event» feed cards, its ayah page section, its events in the app search and the «timeline» step of the first-launch tour. `main` hides them through `LATER_PAGES` and `LATER_CARDS` in `mobile/src/lib/later.ts`; the «في قصة مَن هذه الآية؟» quiz stays on `main` and its «افتح» reads the ayah that names the prophet. On `release-2` the next sync must set `LATER_PAGES` to `[]` and drop `'prophets'` and `'event'` from `LATER_CARDS`; the tests in `ayahPage.test.ts`, `searchAll.test.ts` and `later.test.ts` follow `nowPage('/prophets')`, so they check the full page there.
- The chain drawing (#1327; #1318 hid it on `main`): the «الرسم/النص» isnad toggle on the Sahih and Forty pages, the «من الإسناد» feed card and the «من حدّث به؟» quiz, rebuilt on main's Preserved text in the 2026-12-06 sync (#1466).
- Syncing (owner 2026-12-06): on conflicts main's code wins, then the features above are rebuilt on it; sync PRs merge with a merge commit, never squash.

## CI

The `checks` job in `.github/workflows/ci.yml` picks its scope from the branch a pull request targets (owner, 2026-12-07: the website is release 2):

- A pull request into `main` runs the app scope: `npm run lint:app`, `npm run typecheck:app` and `npm run test:app`. These leave out website-only code and tests.
- A pull request into any other branch, `release-2` and the main-to-release-2 sync PRs included, runs everything: `npm run lint`, `npx tsc --noEmit` and `npm test`.

Every pull request also runs the `app-ui` job: the app half of the Playwright UI tests (`E2E_ONLY=app`, e2e/README.md), about 10 minutes (owner, 2026-12-12). A pull request into `main` whose every changed file is documentation (a `.md`, `.json`, `.png` or `.jpg` file in `docs/` or `agents/`, or a `.md` file at the root or in `.github/`) runs only the feature map and records tests, inside `checks`, and skips `mobile` and the UI tests (owner, 2026-12-23). The book text in `data/` is not documentation. A pull request into another branch always runs everything, because its base can change to `main` later and the finished checks stay.

The `Protect main` ruleset requires `checks`, `mobile` and `app-ui`.

`scripts/ci/testScope.mjs` decides what is website-only from the imports, read with the TypeScript parser, so there is no list to keep. It follows every import from `shared/`, `scripts/`, `mobile/`, `e2e/`, `data/` and `party/` into `src/`. A file counts as website code when it imports Next, React DOM, Prisma or Neo4j (type-only imports aside), or imports a file that does. A test is website-only when it is website code or imports a `src/` file that the walk never reached. `node scripts/ci/testScope.mjs website-tests` lists them. A test of `shared/` code belongs in `shared/`, so `main` keeps running it; a website test that also checks shared code splits that part out. The app lint and type check also cover the `src/` files the walk reached and the `src/` tests `main` still runs. The workflow file is the same on both branches, so a sync never drops the website tests from `release-2`.

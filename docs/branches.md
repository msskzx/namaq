# Branches

There is one long-lived branch, `main`. It holds release 1, and every merge publishes to Expo.

- Every pull request targets `main`, or the branch of the open pull request it builds on.
- Work for release 2 does not start before release 1 ships (owner, 2026-12-24). It will start from `main`.
- What waits for release 2 is listed in [docs/release-plan.md](release-plan.md). Where its code is already on `main`, `mobile/src/lib/later.ts` hides it from the phone.

The `release-2` branch, which held deferred work from 2026-11-24, is retired (owner, 2026-12-24). Its commits stay readable in pull request #1466. Of what only it had, Ibn Rajab's eight hadith return to `main` (#1871), and the chain drawing (#1327) and the «من أخرجه؟» quiz are dropped.

## CI

The `checks` job in `.github/workflows/ci.yml` picks its scope from the branch a pull request targets (owner, 2026-12-07: the website is release 2):

- A pull request into `main` runs the app scope: `npm run lint:app`, `npm run typecheck:app` and `npm run test:app`. These leave out website-only code and tests.
- A pull request into any other branch runs everything, the website included: `npm run lint`, `npx tsc --noEmit` and `npm test`.

Every pull request also runs the `app-ui` job: the app half of the Playwright UI tests (`E2E_ONLY=app`, e2e/README.md), about 10 minutes (owner, 2026-12-12). A pull request into `main` whose every changed file is documentation (a `.md`, `.json`, `.png` or `.jpg` file in `docs/` or `agents/`, or a `.md` file at the root or in `.github/`) runs only the feature map and records tests, inside `checks`, and skips `mobile` and the UI tests (owner, 2026-12-23). The book text in `data/` is not documentation. A pull request into another branch always runs everything, because its base can change to `main` later and the finished checks stay.

The `Protect main` ruleset requires `checks`, `mobile` and `app-ui`.

`scripts/ci/testScope.mjs` decides what is website-only from the imports, read with the TypeScript parser, so there is no list to keep. It follows every import from `shared/`, `scripts/`, `mobile/`, `e2e/`, `data/` and `party/` into `src/`. A file counts as website code when it imports Next, React DOM, Prisma or Neo4j (type-only imports aside), or imports a file that does. A test is website-only when it is website code or imports a `src/` file that the walk never reached. `node scripts/ci/testScope.mjs website-tests` lists them. A test of `shared/` code belongs in `shared/`, so `main` keeps running it; a website test that also checks shared code splits that part out. The app lint and type check also cover the `src/` files the walk reached and the `src/` tests `main` still runs. Nothing runs the website tests on `main`, so run `npm test` and `npm run build` before website work starts again in release 2.

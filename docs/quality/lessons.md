# Lessons from the quality pass

Written 2026-12-07, after the pass that started on 2026-11-28 (owner asked: what worked, so we keep doing it, and what
failed). The numbers are in [metrics.md](metrics.md), the pull requests and open items in [work.md](work.md).

## What worked, and the rule to keep

1. **A rule ships as a check with a list that only shrinks.** Written rules drifted for weeks; checked ones reached zero
   within days. The app's lint list (`mobile/eslint-suppressions.json`) went from 89 files to empty in seven days,
   React Compiler findings from 166 to 0, raw effects in screens from 138 to 0. Keep: every new rule gets its check
   and its frozen list in the same pull request, and a fix lowers the list.
2. **A check finds bugs a person would meet.** The empty-catch rule found the adhan that could never ring and saves
   that failed without a trace. The navigation rules found 79 links that left a tab empty on back. Keep: when a rule
   is agreed, run it over the whole app at once, not over the feature that raised it.
3. **One entry for each shared thing, with a guard on every other path.** Preserved text moved book words behind one
   drawer in more than fifteen pull requests (#1368 to #1485); 3 files that drew Sahih routes from strings went to 0. Keep: a guard
   goes first to a skeptic, then to a reviewer of the idea (AGENTS.md), so it fences the path and not the symptom.
4. **A reviewer who did not write the code.** Reviewers caught 52 problems over 13 quality pull requests, two of them
   bugs the fix itself had brought in (a loading note that flashed, a link that replaced the page). Keep it for every
   pull request, docs included.
5. **Measure before fixing.** Start-up was thought slow from loading data; measuring showed the home feed's first
   round and two people searches (#1419). Keep: a speed fix starts from a profile and states the number before and
   after.
6. **Docs written by code.** The feature map is built from the routes, and its test fails when the code moves. Keep:
   a doc that lists what the code holds is generated and tested, not typed.

## What failed

1. **Checks that did not run.** CI on pull requests was off, so #1266 and #1276 merged with red tests (#1278 fixed
   them). After it came back, a push sometimes started no run, and main runs no tests on push, so two green pull
   requests can still leave main red together (stale feature map, 2026-12-03). The Expo publish failed silently from
   #1253 to #1268. The UI tests run only by hand, and one («من التراجم») was found failing on main at 2937766 (2026-12-06)
   only because another thread happened to run it.
2. **The numbers went stale.** The dashboard was last updated on 2026-11-28 and still said "today". work.md stopped
   logging quality pull requests after #1416, and its open list kept items that were already done. Counts beyond
   `npm run quality:count` (the Preserved lists, the pager list, the shared-first baseline) are counted by hand.
3. **Guards written alone.** The tree bug came back after three records (R0031, R0042, R0051), each guarding the
   last symptom, until one builder for every tree was agreed. This is why a guard now needs the skeptic first.
4. **The website was left out.** It is frozen, so it still has 4,492 comment lines, 44 empty catches, 220 useEffect
   and 61 timers. All of it comes due when the website returns.
5. **Bombadil was never tried** (on hold since 2026-11-28).

## To adopt from now

- The pull request that changes a counted thing adds its row to metrics.md and its row to work.md, with its review
  notes. No batch recounts.
- A main that fails is fixed before anything else merges: tests, the generated feature map and the Expo publish alike.
  Making CI a required check, on pull requests and on pushes to main, is on the owner's list (2026-12-01).
- `npm run quality:count` prints every count the metrics table uses, so a recount is one command (built 2026-12-07). A
  new shrink-only list goes in a `.allow.ts` or baseline file that the guard and the count both read, never inside a test.

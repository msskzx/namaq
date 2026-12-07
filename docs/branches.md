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
- The chain drawing (#1327; #1318 hid it on `main`): the «الرسم/النص» isnad toggle on the Sahih and Forty pages, the «من الإسناد» feed card and the «من حدّث به؟» quiz, rebuilt on main's Preserved text in the 2026-12-06 sync (#1466).
- Syncing (owner 2026-12-06): on conflicts main's code wins, then the features above are rebuilt on it; sync PRs merge with a merge commit, never squash.

# Working on Namaq

Rules for any agent (Claude Code or otherwise) making changes in this repo.

Before starting any implementation or documentation change, read and follow the
[collaboration skill](agents/collaboration/SKILL.md). It covers issue ownership,
concurrent work, draft PRs and dependencies.

## Release plan

- [docs/release-plan.md](docs/release-plan.md) holds everything the owner agreed for release 1,
  release 2 and later, and his answers to open questions. Read it before starting work, and add
  new agreements there. Everything built now is for release 1, on `main`. New features and
  deferred work wait for release 2, see [docs/branches.md](docs/branches.md). For
  researched or new work the owner decides the release: say which you would suggest and why.

## GitHub milestones

- Group related issues by a result the team can verify. Use `R<number> · Area · Deliverable`,
  for example `R1 · Recitation · Stabilize voice recognition on iPhone`. `R1` means release 1.
  Start the deliverable with a verb. Do not number milestones in sequence.
- Before creating a milestone, check the [existing milestones](https://github.com/msskzx/namaq/milestones).
  Reuse the one that covers the work. Use the release agreed with the owner and leave the
  due date empty unless the owner has set one.
- Describe the objective, what is in and out of scope, how to verify completion and any
  dependencies. Record blocking issues with GitHub’s **Blocked by** relationship.
- When creating or claiming an issue, assign it to the milestone whose result it delivers.
  Leave the milestone field empty for unscheduled proposals and epics spanning multiple milestones.
  Link each PR to its issue and keep the [issue and PR title format](agents/collaboration/SKILL.md#2-issue-format).
- Before closing a milestone, verify its completion criteria and record where any deferred
  issues will be tracked.

## Writing

- Invoke the `unslop` skill before writing prose: docs, commit messages, PR
  descriptions. It lives in `.claude/skills/unslop/`, so it is in the repo and
  needs no install, and it applies to every change rather than to documentation
  work alone.
- No comments (owner, 2026-11-28). Say it in code, a test or a lint rule. When a reader
  needs a reason the code can't show, write only `// see docs/<file>.md` or `// see R00xx`.
  Lint directives (`eslint-disable…`, `@ts-…`, `@vitest-environment`) stay. `quality/no-comments`
  (`shared/lint/quality.mjs`) enforces this in `mobile/` and `shared/`.
- No raw effects or timers in app screens and components (owner, 2026-11-28): no `useEffect`,
  `useLayoutEffect`, `useInsertionEffect`, `setTimeout`, `setInterval`, `requestAnimationFrame` or
  `requestIdleCallback` outside `mobile/src/lib/` and test files.
  Derive the value, act in the event handler, or use a hook from `mobile/src/lib/hooks/`. Old code is
  listed in `mobile/eslint-suppressions.json`, which may only shrink: after removing a case, run
  `npx eslint src scripts --prune-suppressions` in `mobile/`. See docs/quality/effects.md.
- Colours only from the palette (owner, 2026-11-30): no hex, `rgb()` or colour name in `mobile/src` outside
  `mobile/src/lib/palette.ts`, and a style's `color` uses a text token. `quality/palette-colours` enforces it, and
  `mobile/src/lib/palette.test.ts` checks every text token against WCAG. A marked word is ink on a band, never a
  coloured word, except the tajweed colours and a word said wrong in voice recitation (`misread`; owner, 2026-12-31). See docs/quality/contrast.md.
- Import boundaries (owner, 2026-11-28): `shared/` imports only `shared/`; the app never imports the website;
  `mobile/src/ui/` imports no feature or page; only `app/` routes import a screen. `quality/import-boundaries`
  enforces them, from the list in `shared/lint/importZones.mjs`. See docs/quality/imports.md.

## Website, phone app and shared code

- The website is in `src/`. The phone app (Expo) is in `mobile/`; see `mobile/README.md`.
- Release 1 is the phone app alone: it works offline, needs no login and never depends on the
  website. The website code in `src/` is frozen until release 2; on `main`, change it only when
  the app's own code needs a fix there.
- Pure logic and data that both use live in `shared/` and are imported as `@shared/...`.
  Code in `shared/` imports no packages, no React and no database, and uses relative
  imports, so the app's bundler can read it.
- Move code into `shared/` when the app needs it, and keep the website's tests passing. A website test that reads
  data the repo no longer holds goes with that data; the commit before the removal keeps both (`2e85fa70`).
- No page lives on the website alone (owner, 2026-11-18), except the owner's review tools
  (`/quizzes/questions`, `/quran/cards-review`). About, privacy and attributions are app pages too
  (`mobile/src/screens/info.tsx`), reading their text from `shared/infoPages.ts`
  and, for privacy, `shared/privacy.ts` (the store's answers are in [docs/store-privacy.md](docs/store-privacy.md)).

## Testing

- Only meaningful tests (owner, 2026-11-19). Every agent building a feature
  cleans up that feature's tests: each test protects an owner rule or a past
  bug, and you can say which in one sentence. No filler tests (render-only,
  class names, constants repeated) and no magic numbers: a hard-coded count
  becomes a rule that holds for every item plus "there is at least one". A
  guard's shrink-only baseline is not a magic number.
  [docs/ship-checklist.md](docs/ship-checklist.md) section 9 has examples.
- Few tests, each about something important (owner, 2026-12-24). A test is worth
  adding when a reader would lose something if it failed: wrong or missing source
  text, a wrong answer, lost data, a page that does not open, an action that does
  nothing. Do not write a test that only checks a word, button, heading or card is
  there or is gone. Write one general test over every item, not one per item, and
  extend a test that already walks the flow before adding another.
- The guards that make every screen use our shared pieces stay, and new ones follow
  the guard rule (owner, 2026-12-24): a book's words through `Preserved`, ayat
  through AyahFlow, presses through `Tap`. They protect every page at once, so the
  rule above does not cover them.
- Catalog data (people, battles, events, sira stories) has no per-person,
  per-chapter or per-story test files (owner, 2026-11-22): they froze what one
  batch decided, so a correct fix from a source broke them. A new rule is
  written once over the whole catalog in `data/catalog/catalogRules.test.ts`
  (which runs the catalog validator), beside `claimProvenance.test.ts` and
  `events/stories.test.ts`. After a catalog change and before running the app tests, rebuild
  the phone database with `npm run graph:build -- --target=phone --offline` (see [phone build](scripts/graph/APP.md)).
- New functionality has a test for what matters in it, by the rule above. A change to
  wording, layout or looks needs none: check it by eye.
- Colocate tests next to the code they cover, named `<file>.test.ts(x)`
  (see `src/lib/subjectSearch.test.ts`, `src/lib/model/database.test.ts`).
  Run with `npm test` (Vitest).
- Before considering a change finished, run the checks of the branch it targets. A PR into
  `main` passes `npm run lint:app`, `npm run typecheck:app` and `npm run test:app`, plus
  `npm run lint` and `npm run typecheck` in `mobile/`. A PR that changes the website passes the full
  `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build`, plus the `mobile/` checks; `npm run build` catches Next.js's page-export-shape errors (a `page.tsx`
  may only export `default`, `metadata` and the other names Next recognizes) that the other three
  miss. CI runs the same split ([docs/branches.md](docs/branches.md), "CI").
- [docs/feature-map.md](docs/feature-map.md) names every screen of the phone app and the tap that opens it. Use those
  names when writing about the app; a new screen gets an entry in `e2e/featureMap.mjs` (its test fails until it does).
- A change to the phone app is used before it merges (owner, 2026-11-21): run
  `npm run phone -- start` and tap through the feature you changed step by step,
  looking at each dark, iPhone-size screenshot as a person would, then save the
  walk with `npm run phone -- save <name>` when the flow is worth keeping. Post
  the screenshots with the result. The web build does not show native gestures,
  haptics, the native fonts' shaping, audio, notifications or the share sheet;
  name those in the PR for the owner's Expo Go check. See
  [e2e/README.md](e2e/README.md), "Using the app".
- A change to the phone app, or to a website page the UI tests visit, also runs
  `npm run test:ui` (Playwright, about 10 minutes for the app half; see [e2e/README.md](e2e/README.md)).
  The app half is also the `app-ui` CI job on every pull request, a required check on `main` (owner, 2026-12-12,
  after #1518 broke seven UI tests that no CI job ran). Run it locally before marking the PR ready for review.
  In a cloud container run `./e2e/cloud-db.sh` first and export the two URLs it prints, or the
  website's database pages skip. A new flow a reader depends on gets one test there that does what
  the reader does and checks the result, unless a test already walks it.

## Review and merge

- Run [docs/ship-checklist.md](docs/ship-checklist.md) before marking a PR ready for review:
  tick the sections your change touches and paste them under `## Checks` in
  the PR body. It holds the owner's standing feedback; rules a test could
  check are proposed in [docs/plans/guard-proposals.md](docs/plans/guard-proposals.md).
- Review then merge (owner, 2026-11-28 and 2026-12-02). Once the writer requests review,
  a reviewer who did not write it reviews the PR on GitHub with fresh context. Two independent
  reviewers when the PR touches source text, the text pipelines (AyahFlow, hadith and isnad
  display) or guard tests. The writer fixes the notes. Once the reviewers approve, every check run
  on the PR head has finished green and no open question remains for the owner, the last reviewer
  to approve merges. The writer never merges its own PR.
- The reviewer reads every test the PR adds and asks for the removal of one that breaks the rules under
  Testing, such as a test that only checks a word or a button is there. The PR does not merge with it.
- Mark the draft ready for review only after the work is complete and all checks under
  "Before considering a change finished" pass. CI runs on every pull request; which checks run on which branch is in
  [docs/branches.md](docs/branches.md), "CI". A migration the
  owner applies is not a reason to hold the merge: write the change so the app
  works before the migration is applied. Do not open a PR to ask whether the
  work is right; ask before, in the plan.
- After merging a PR that touches `mobile/` or `shared/`, check that the `expo update` run for the merge
  commit (`.github/workflows/expo-update.yml`) succeeded: it is how the owner's Expo Go gets the change, and
  it failed silently from #1253 to #1268. A failed run is fixed before anything else merges. Its typecheck
  installs only `mobile/`, so code under `mobile/` (tests included) must not need the root `node_modules`.
- Records of past challenges live in [docs/records](docs/records/README.md).
  Records carry judgment a test cannot check (how to read a source, what a
  citation allows). A mistake that can happen again is not fixed by a record:
  see "One entry for each shared thing" below.
  Before starting a task, and again after a first fix fails, search them (`rg`
  over `docs/records`) and read the ones that match. When you solve a real
  challenge in a way the code alone does not show, add a record in the same PR,
  in the format the README there gives: `docs/records/RNNNN-short-title.md`
  with the next free number, and a row in the README index. Write a record only
  for judgment a test cannot check; when the same mistake comes back, propose a
  guard to the owner instead of a second record. When a record changed a
  decision in the work, the PR description ends with a `Records used:` line
  naming it by its `R` id (for example `Records used: R0019, R0021`). Leave the
  line out when no record did; do not write `Records used: none`. Every `R` id
  on that line counts as a use, so mention a record you wrote elsewhere in the
  description. `npm run records:used` counts them; `npm run records:export` copies
  the records and those counts into Distillate, whose /records/stats page and
  record pages show them.
  Distillate lessons are long write-ups written only when the owner asks.

## Sources and attributions

- Every book, text, data set, font and library Namaq draws on is listed once in
  `shared/sources.ts`, with its licence and the pages that use it. The website's
  `/sources` (books) and `/attributions` (everything) render that list, and so
  does the app's own attributions page (opened from its settings). **A PR that adds a data source or book adds it
  there in the same PR**, with the licence as the source states it; one that
  stops using a source removes it.
- A book may ship whole, built in or as a download, when it is an old author's own text
  in the public domain: show only the author's words, without the modern editor's
  footnotes or additions, with the page number and a link to the edition. Modern works
  (for example al-Muyassar, Hisn al-Muslim, al-Albani's annotated books) need the
  publisher's or author's written permission before any of their text ships; until then
  quote a short attributed line and link out.

## Established claims only

Owner, 2026-11-18: Namaq shows average readers correct, established information.
It does not enter scholarly discussions, show doubtful claims, or present a point
the sources disagree on as settled.

- A quiz never asks about a disputed point, unless its right answer holds every
  valid opinion with its references (a raid in year 4 or 5: «٤ أو ٥ هـ»), and the
  wrong choices are clearly wrong (١٠ هـ, ١٢ هـ).
- Poems, sayings and reports in the feed and in quizzes start with the most
  authentic: a report in al-Bukhari or Muslim, or one a named scholar graded
  sahih. Those whose wording, line order or speaker differ between reports wait.
- A disputed point is not dropped (owner, 2026-11-18). It shows, or is asked,
  attributed: each opinion named by who holds it, with its reference
  («عند فلان: كذا، وعند فلان: كذا»), as one answer. Never «قيل» for a valid
  opinion. A question can ask who said it («من قال: فيّ نزلت؟») when that is
  exactly what the source holds.
- When more than one source states the same fact and we have found them, cite
  them all.
- When a generator or a reviewer cannot tell whether a point is disputed, it
  words it attributed and lists it for the owner.

## Feed card and quiz

- A new app feature ships with its card in the home feed. The card uses the feed's post
  shape (`PostHead`, and `Post` around the feature's own component, in
  `mobile/src/components/HomeFeed.tsx`).
- When the feature has something to ask, it also ships a quiz kind that comes into the
  feed (a new entry in `FEED_QUIZ_NAMES` in `shared/quiz/feedQuiz.ts`).
- The sketch the owner sees before the build shows the card and the quiz.
- Each new card kind and quiz kind belongs to exactly one interest in
  `shared/interests.ts` (its `cards` or `quizzes`), and the card's item list goes in
  `LIST_OF` in `HomeFeed.tsx`; `shared/interests.test.ts` fails on a kind left out.
- A feature without a card is named in the PR with the reason.
  [docs/feed-cards.md](docs/feed-cards.md) lists the cards, the quiz kinds and the
  named exceptions; the PR updates it.
- No box inside a feed card (owner, 2026-11-19): the post's card is the only box.
  Actions on the post (open, save, share, «⋯») sit in the row under the card. Tools
  that change the card itself go in its `CardStrip`, inside the card: the quiz card's
  «تلميح» | «تحقق» (owner, 2026-12-05), «هل تذكرها؟»'s recite buttons (2026-12-04),
  the compare card's tools (2026-12-06; on Home the compare and tree cards have none,
  2026-12-30); `mobile/src/ui/README.md` lists which card
  uses which. The shared pieces do it for you: a `Card`
  inside a card draws flat (app `ui/Card`, website `common/Card` with `Card.css`), and a
  button row wrapped in `UnderCard` joins the row under the card (app `ui/Card`,
  website `common/UnderCard`). A piece that frames itself asks `useInsideCard()` (app).
  `e2e/app/home.spec.ts` checks the tree quiz card.
- This is a workflow rule checked in review, not a guard test.

## Quiz questions

- **What a question must never do** (owner rules from the retired quiz bank's review page, which held
  them until 2026-12-12; they bind every kind): ask who a named person's father or mother was; use
  masculine wording for a woman or feminine wording for a man; let the shown names give away a sibling
  tie (an obvious shared patronymic); show raw slugs, internal family names or cut-off text; offer a
  wrong choice that is also true, ambiguous or indistinguishable from the answer, so exactly one choice
  is true; ask from a virtue passage that names its subject, mixes unrelated material or is too vague
  to point to one person; ask a battle question that only tests whether someone is on a roster. The
  answer must be what the cited evidence says, exactly.
- **No question gives its answer away** (owner, 2026-11-17 and again 2026-11-19). This holds for every
  quiz kind built in code in `shared/quiz/` (`CHOICE_KINDS`). Judge each kind by the reader's eye, not
  by a number: the answer must not be written in the question (a raid asked "where" when its name is the place, «سرية أبي سلمة إلى قطن»; an ayah that says
  its own surah's name), told by the names (a father and son «X بن Y» asked how they are related; «أم
  سلمة» and «أبو سلمة»), already on the page (how 'Asim reads a word on a Hafs page), said beside the
  asked word (a meaning the ayah states next to it), or picked out by the choices' look (the only long
  choice, the only one with a second reading). `shared/quiz/giveaway.test.ts` runs every registered kind
  through `givesAway` (`shared/quiz/giveaway.ts`); what only the subject shows (names, a page's reading)
  is checked in the kind's own builder and test. For a PR that adds or changes a kind, the author
  reads twenty questions as a reader would before requesting review. The reviewer does the same
  before approval. Record both checks in the PR.
- **Wrong choices come from the part of the Quran the quiz is set to** (owner, 2026-11-19): a juz 30
  quiz offers no surah or ayah of juz 29. A kind whose choices are places checks them against the scope,
  as `whichSurah`, `tafsirQuiz`, `meaningQuiz` and `compareQuiz` do; `giveaway.test.ts` checks it.
- **A question about a man offers men, one about a woman offers women** (owner, 2026-11-19): every person or name a choice
  holds is of the asked person's sex («أم المساكين» is never offered for al-Zubayr). The Prophet's ﷺ
  names are never a wrong choice; they are asked about on their own. Each kind's test checks both.
- **Each thing about a person is its own kind and its own interest** (owner, 2026-11-19): kunya, laqab,
  virtue, ties… so a reader who does not want kunyas turns them off alone (`shared/interests.ts`).
- **Mutashabih quizzes ask only what the mutashabih books set side by side** («في كتب المتشابهات»,
  category `mutashabeh`), never our own «تدبّر» pairs (owner, 2026-11-19): `quizFilters` fixes the kind.
- **Every question says where its answer comes from** (owner, 2026-11-19): each kind fills `sources`
  (`shared/quiz/sources.ts`), every book a fact stands on, each with where in it; the screens draw them
  after the answer with `QuizSources` (app `mobile/src/components/QuizSources.tsx`, website
  `src/components/quiz/QuizSources.tsx`), one collapsed line per book. A kind adds no «المصدر» note of
  its own. A kind whose books give nothing away sets `sourceAhead`, and the app shows those books, without places, before
  the answer too (owner, 2026-12-05, «في أي مادة؟»). `shared/quiz/sources.test.ts` runs every registered kind and the trees.

- **A kind reads no whole book to ask one question** (owner, 2026-12-07): data-only work goes in
  `writePools()` at build time; `shared/quiz/firstQuestion.test.ts` holds it ([docs/plans/quiz-pools.md](docs/plans/quiz-pools.md)).

## Local verification

- The repo no longer fills the website's PostgreSQL or Neo4j (owner, 2026-12-12: one source, `data/`, and one
  pipeline, the app's). The seeds, syncs, imports and projections that wrote them were removed; their last version
  is commit `2e85fa70`. The website code that reads those databases stays, frozen, until release 2 rebuilds the
  site on the app's data.
- For the phone app, use `npm run phone` (see Testing), not a browser tool.
  On the website, use browser computer-use (screenshots, clicking, typing) only
  when the user asks for it or to check what lint, tsc and the tests can't,
  such as rendered layout or force-graph physics.

## Git

- Before planning or editing in a new or reused worktree, run `git fetch origin main`
  and integrate the fetched `origin/main`, preserving existing work. Verify with
  `git merge-base --is-ancestor origin/main HEAD` before editing. Fetch again
  before opening a draft and before marking it ready. Integrate new commits and
  rerun the required checks before review.

- Keep worktrees inside the main checkout, under a root named for the agent that
  creates them: Codex uses `.codex/worktrees/<branch-name>` with
  `codex/<branch-name>` branches, Claude Code uses `.claude/worktrees/<branch-name>`
  with `claude/<branch-name>` branches. Any other agent follows the same shape
  under its own dot-directory. Home-directory roots such as `~/.codex/worktrees` are not
  the project default. For desktop-created worktrees, set Settings > Worktrees >
  Worktree root to the matching repository-local path; this file does not change
  the app setting automatically.
- In every new worktree, create and verify the `.env` symlink described under Local verification before running project commands. Reuse the main checkout's file; preserve an existing file instead of overwriting it.
- A worktree is a separate working directory sharing only the main checkout's
  git history, not its `node_modules` -- gitignored files live on disk per
  checkout, so Next.js/Node have nothing to resolve `import`s against until
  something is there. Symlink it to the main checkout's
  (`ln -s <main-checkout>/node_modules node_modules`) rather than running a
  fresh `npm install`, as long as the branch hasn't changed `package.json` or
  the lockfile; if it has, install instead so the worktree gets its own,
  correct set of packages.
- Branch names should not contain numbers.
- Commit messages follow Conventional Commits: `type(scope): summary`
  (e.g. `fix(graph): ...`, `feat(search): ...`, `test(pipeline): ...`),
  matching existing history.
- PR descriptions must include a summary of what changed and why, not
  just a list of touched files.
- Target `main`, or the branch of the open PR yours builds on
  ([docs/branches.md](docs/branches.md)).
- The PR author rebases a conflicting branch or explicitly delegates the rebase.
  For a stacked PR whose base was squash-merged, run
  `git rebase --onto main <old-base-branch>` so the commits the squash already took
  drop out, re-run the checks under "Before considering a change finished", and push with
  `--force-with-lease`. Stop and report when two PRs changed the same lines, when
  the work's `summary.md` coverage counts disagree after the rebase, or when the
  resolution changes any line outside the conflicted hunks. That last case goes
  back to a reviewer.
- After a PR merges, delete its local branch and remove its worktree if it has
  one (`git worktree remove <path>` before `git branch -D`, since a worktree
  checkout blocks the branch delete). Delete the remote branch where the session
  is allowed to; cloud sessions are not, and that is fine.

## Shared first

Owner, 2026-11-17: the same control kept being built again (three recite bars,
two top bars and five hand-drawn copies, 74 icon buttons in 11 sizes), so
features drifted. Screens arrange shared pieces; they never draw their own
controls or boxes. The shared folders are `mobile/src/ui/` (app) and
`src/components/common/` (website); `mobile/src/ui/README.md` lists the app's
pieces. Plan and inventory: `docs/plans/shared-first.md`.

- Before building any button, bar, sheet, menu, card, tab row, chip, field,
  list row, empty message or loader, look in the shared folder. If the piece is
  there, use it.
- If it is there but lacks what you need, add an option (a prop) to it and
  check every current caller still looks the same. Never copy it.
- If it is not there, build it in the shared folder first, list it in the
  README, then use it. A look used by one screen is still a shared piece.
- Feature pieces shared by several screens (the recite controls in
  `components/recite/`, the tree, the Quran text module) are built from the
  pieces in the shared folder too.
- One view per feature (owner, 2026-11-19): a feature's view is one shared
  component that its page, its feed card and its quiz all draw, never a copy
  per place. Build it as a component from the start, since every feature gets
  a feed card and a quiz. Example: `mobile/src/components/TiesChain.tsx` draws
  a chain of ties in «بينه وبين…» and in the «صلة» feed card.
- No icon draws a Latin letter or a Western digit (owner, 2026-11-19): this is
  an Arabic app, so «A», «Aa», «AZ», «01» or «H1» in an icon reads as foreign.
  `shared/noLatinIcons.test.ts` fails on any such lucide icon in the app or the
  website; add an icon to its list when a new one draws a letter.
- Every PR that touches UI has a line before `Records used:`:
  `Shared pieces: used Button, Sheet; added Chip` (or `none`).
- `shared/sharedFirst.test.ts` counts, per file, what is drawn outside the
  shared folders: controls (raw `Pressable`, `Modal`, `TextInput`, `Switch`,
  loaders, `BlurView`, tappable `Text`/`View`, tap gestures; on the website raw
  `<button>`, `<input>`, dialogs, popovers, portals, fixed overlays, clickable
  `div`s) and boxes (rounded corners with a border or the card colour, literal
  radii; `rounded-*` and `border-radius` on the website). Today's counts are in
  `sharedFirst.baseline.json`. A file may never draw more than its count; a file
  that draws less has its count lowered (`UPDATE_BASELINE=1 npx vitest run
  sharedFirst`). Never raise a count to let a new copy in. Tree drawings, the
  mushaf page, videos and theme swatches are exempt from the box count.

## One entry for each shared thing

Features drift when a new place draws an existing thing its own way: the tree
was rebuilt three times (#776, #811, #825), and Quran text lost its signs and
room in every feature that shaped it itself. Each shared thing has ONE entry
point and a guard test that fails on any other path. Before building, find the
thing here and use its entry; give it a prop for the new place rather than a
copy. A guard checks every caller of the lower-level code it replaces, not
only the feature that was reported (docs/records/R0054).

When a bug comes back, or a fix would have to be repeated in another feature,
do not add a guard on your own. A guard written alone tends to fence the
symptom and leave the second path open (the tree bug returned after R0031,
R0042 and R0051, each cited by the next fix, until the owner agreed one
builder for every tree). Write a short proposal first: the one pipeline every
feature should go through (entry, levels, what each feature passes in), the
callers that leave it today, and the guard that would fail on any other path.
Then two fresh subagents, given the bug, the code and the proposal but not your
reasoning, review it in turn (owner, 2026-12-01):

1. A skeptic judges whether the guard is needed at all or is a bad idea. If it
   is not needed, drop it.
2. If the skeptic agrees it is needed, a second reviewer checks that the idea is
   correct: it looks for a caller the pipeline misses and shows that the guard
   fails when the old path is put back. You and the reviewer settle on one form.

Then build the pipeline and the guard, add the row here, and merge without
waiting for the owner, unless a real open question remains.

| Thing | Entry | Guard |
| --- | --- | --- |
| Verification | `src/lib/model/verification.ts` checks the saved revision | `scripts/ci/verifyReadings.ts` compares readings with the pull request base and requires a matching extraction record for a new or changed checked reading |
| Model predicates | `src/lib/glossary/registry.ts` and generated tuple | `scripts/glossary/generate.test.ts` and `src/lib/glossary/schema.test.ts` |
| Quran text | the Quran module (`shared/quran/quranText/`, `mobile/src/components/quran/text/`, website `src/components/quran/text/`) | `shared/quran/oneQuranText.test.ts` |
| Tree | builders in `shared/quran` (`createTreePresenter`, `compareTree`), drawn by each platform's `BranchTree` | `shared/quran/oneTree.test.ts` |
| Link out of Namaq | `ExternalLink` (web and app) | `src/components/common/ExternalLink.test.tsx` |
| Recite mode (تسميع) | `useRecite` (state) + `RecitePill` (bar) in `src/components/recite/` and `mobile/src/components/recite/`; the app's pen writes the whole ayah (owner, 2026-12-30) | `shared/quran/oneRecite.test.ts` |
| Button | `src/components/common/Button.tsx` (website), `mobile/src/ui/Button.tsx` (app) | `shared/sharedFirst.test.ts` counts raw buttons per file (no new ones) |
| Controls and boxes | `mobile/src/ui/` (app), `src/components/common/` (website) | `shared/sharedFirst.test.ts` |
| Icon without Latin letters | lucide icons, minus those that draw a letter or a Western digit (owner, 2026-11-19) | `shared/noLatinIcons.test.ts` |
| Surah name | `surahName` / `SURAH_NAMES` in `shared/quran/surahNames.ts` (pause form with tashkeel, «البَقَرَةْ»); `SURAH_TITLES` only for a mushaf page's surah headers; the plain `name` only for matching | `shared/quran/oneSurahName.test.ts` |
| Tap size (44 × 44 pt at least, owner 2026-11-19) | app: `Tap` in `mobile/src/ui/Tap.tsx` widens its hit slop to `MIN_TAP` (`mobile/src/ui/tapSize.ts`); website: `Button`'s `TAP_FLOOR` | `shared/tapSize.test.ts` |
| Bar floating over a page | `FloatingBar` (`mobile/src/ui/FloatingBar.tsx`, `src/components/common/FloatingBar.tsx`), places in `shared/barPlaces.ts` | `e2e/app/mushaf.spec.ts` (the recite bar floats) |
| Words of a Sahih hadith in a catalog file (owner, 2026-11-24: one hadith text) | `sahih('bukhari', n, from, to)` in `src/lib/catalog/sahihText.ts`, read from the pinned editions; `npm run graph:inspect -- --report=story <slug>` prints a story with its words | `data/catalog/catalogRules.test.ts` ("copies no words of a Sahih hadith it cites") |
| Band behind marked words (owner, 2026-12-01: adjacent words of one tone share one band; 2026-12-02: neighbouring bands of two tones meet halfway across the space between them) | AyahWords given a kind (`mark`, `lit`, `chosen`, `forgot`), never a colour; a row of `AyahFlow` holds only `AyahWords` and `RowItem`, and joins the bands itself (`bandJoins`, `WordBand`); measured drawings (mushaf, tree, videos) join with `bandRuns` in `shared/quran/quranText/bands.ts`; colours come from `@/lib/marks` | `quality/band-colours` (`shared/lint/bandColours.test.ts`); `AyahFlow` throws on any other child of a row |
| Where an ayah is, on a card (owner, 2026-12-23) | `AyahPlace` (`components/quran/text/`): a tinted band above the ayah or run of ayat, the surah name in bold then the number, no lines around it; the whole band opens the mushaf there («اقرأ», `read="tap"`), or only shows where the card itself is the button (`cue`) or nothing opens (`none`). `LitAyat named` draws one above each run. Lists inside one surah keep the number column; the ayah's own page names it once | by hand |
| Link inside a sheet (owner, 2026-12-02: a sheet is for looking and coming back; a page is where you go to stay) | navigation through `ways.ts` as usual: an open `Sheet` closes itself when the page under it changes (`useCloseOnLeave`, `mobile/src/lib/routeLeaf.ts`); inside a quiz hint and anywhere in a full-screen task (a quiz session, 2026-12-03) `LinksOff` turns links into plain text, read with `useLinked()` (`mobile/src/lib/linksOff.ts`) | `mobile/src/lib/routeLeaf.test.tsx`; `e2e/app/quizzes.spec.ts` (a hint and «الجواب في مصدره» have no link) |
| Link between two things (owner, 2026-11-24: everything links both ways, from one source) | Authored links on catalog records, selected by the graph and read in both directions from SQLite | `scripts/graph/evaluation/phoneHistory.ts` |
| Scene and the page of its ayah, hadith, story, battle or person (owner, 2026-12-24 and 2026-12-30: each opens the other) | `sceneLinks` in `shared/scenes/links.ts` reads the ayat and hadith from the scene's own pages; `ABOUT` there names the person, story or battle its hadith does not lead to. A sira story finds its scene by the hadith both tell (`scenesOfStory`), and a battle by its stories (`scenesOfBattle`). A new kind of scene adds its id and links there and its card to `sceneOf` (`components/scenes/SceneCard.tsx`); `SceneLinkCard` shows it on each of those pages, and `SceneWay` in the scene's top bar leads back | `mobile/src/lib/links.test.ts` |
| Hadith drawn as bubbles in the app (owner, 2026-12-02: speaker chips above, then the full printed isnad and the bubbles as one run; no name over a bubble) | `DrawnReport` (page, feed card) and `scenePictures` (share pictures) in `mobile/src/components/HadithScene.tsx`, given the whole report (they take its isnad and lines themselves) | `shared/oneScene.test.ts` |
| Page-to-page swipe (owner, 2026-12-04: the quiz's hand-made swipe left a question half off the screen) | `ui/Pager` (the native paging list); a drag inside a page holds it with `useHoldPager()`, a page whose own drawing swipes sets `locked` | `shared/onePager.test.ts`: every paging list, pan, fling and PanResponder in `mobile/src` is listed in `shared/onePager.allow.ts` with its reason (`STAYS`), or in `TO_MOVE`, which only shrinks; the hand-made pagers keep today's importers only; no pager package |
| A page of one thing: person, battle, story, Sahih hadith, ayah, prophet's story (feature map rules 6 and 8: a name opens its page, and the same thing opens the same way everywhere) | `openPerson`, `openBattle`, `openStory`, `openSahih`, `openAyahPage`, `openProphetStory` in `mobile/src/lib/ways.ts` | `e2e/featureRules.test.ts` (no route to these pages outside `ways.ts`); `e2e/app/featureCrawl.spec.ts` (every name on every screen, tapped) |
| A book's words (owner, 2026-12-04: never add or drop a word of a book, and none of ours inside it; the Quran keeps its own module) | a `Passage` (`shared/bookText.ts`: its text is an opaque `BookText`, not a string) made only by the named readers, drawn only by `Preserved` (`mobile/src/ui/Preserved.tsx`); a cut is a named rule in its reader with a test; the book's name, the speaker, «» and the reference sit beside it in the parent | `shared/preserved.test.ts` (readers and drawers named, no casts, screens still on strings or importing book data only shrink, every passage's runs join back to the stored text) |
| Work a quiz kind does before its first question (owner, 2026-12-07: a kind never reads a whole book to ask one question) | `writePools()` in `scripts/app/pools.ts`, written to SQLite by `npm run graph:build -- --target=phone --offline`; kinds call `pool()` in `shared/quiz/poolReader.ts` and build only the questions they draw ([docs/plans/quiz-pools.md](docs/plans/quiz-pools.md)) | `shared/quiz/firstQuestion.test.ts` (counts what loading the kinds, one question and `count()` read from Mukhtar, the corpus words, mutashabih groups and people) |

### Quran text

Every Quran text goes through the module, at the first level the feature has
room for: the whole Madina page, a slice of the page, the ayah as the page sets
it, or the ayah copied off the page. "As in the mushaf" holds at every level:
the KFGQPC Hafs page text with its tashkeel, ayah number medallion and every
waqf, sajda and hizb sign. The copied level drops only the position on the
page (two ayat stacked in compare or the matrix, words in a tree box); it keeps
everything else. Features store places (surah:ayah:word), never copies of the
text. The pages are the only stored Quran text: a feature that needs an ayah's
words reads them from the pages (`ayahWordsOf` in
`shared/quran/quranText/ayahWords.ts`), never from a regrouped copy. Built
tree data in SQLite holds keys, pages, roots and word
ranges, and `shared/quran/quranText/corpus.ts` puts the page words back (import
it for tree words). The same ayahWords file maps the corpus's word split onto
the page words. Only the module sets the Quran font. The exceptions are Quran quoted
inside a book, the other readers' readings, and the Quranic
Arabic Corpus's dictionary forms of a word (words, lemmas, similar ayat): none
of them is the Hafs page text. The readings and dictionary forms are stored
in the Madina page's spelling (`scripts/quran/madinaSpelling.ts` at build
time), so no screen converts a word; book quotes keep the book's own spelling,
except where a feature puts a quote back on the page words it quotes (the surah
order page, owner 2026-11-21: `quoteRuns` in `shared/quran/surahOrder.ts`).
An ayah drawn off the page (a quiz's ayah, a choice that is an ayah) goes in
the module's `AyahFlow` with `AyahWords`, which size it from its width as the
reader's flowing text is (`shared/quran/quranText/flow.ts`); the place sets
colour and marks, never a size (owner, 2026-11-19). The guard's `sized` rule
fails a size given to Quran words outside the module.
`oneQuranText.test.ts` lists today's breaks in
`oneQuranText.baseline.json`; the list only shrinks.

## Data model

- A battle participation splits two questions. Whether the person was there is
  the relation (`PARTICIPATED_IN` or `ABSENT_FROM`); what happened to them there
  is the status, and each relation admits only its own statuses, which
  `npm run graph:validate -- --only=catalog` enforces. Record an absence only where a source
  remarks on it. A participation's `summary` carries what the person did in the
  source's own wording, cited like any other value
  ([ADR 0013](docs/adr/0013-separate-attendance-from-outcome.md)).
## Data pipelines

- [docs/data-pipelines.md](docs/data-pipelines.md) describes how data reaches the app: files in `data/`, the
  checks, the SQLite check (`npm run graph:validate -- --only=integrity`) and the builders that write the files the app reads
  (`scripts/build/appFiles.ts` lists them). Read it before authoring or applying a data change.

## Historical evidence data

- Use the [shared extraction skill](agents/extraction/SKILL.md) to record new
  readings or recheck changed evidence in Codex and Claude Code.

- **[docs/extraction-checklist.md](docs/extraction-checklist.md) is required
  reading before recording a person's entry.** It walks the reading order for what a source entry typically
  states (nasab, kunya, appearance, manaqeb, wives, siblings, source-text
  detail). Record confirmed absences in the work's `summary.md` so readers
  can distinguish them from unchecked items. Do not revisit earlier entries
  without a request.
- [docs/companion-extraction-checklist.md](docs/companion-extraction-checklist.md)
  tracks the entries in the book's own order. Check the entry off in the PR
  that extracts it and name its unit.
- Store printed pages and editorial notes separately in `data/history/sources/`.
  Record statements and assertions in `data/works/` and identities in
  `data/entities/`. Cite the edition, volume, printed page and exact passage.
- **Read the text; stop only where it is unclear.** Rules guard what is unclear
  or contradictory ([ADR 0024](docs/adr/0024-read-the-text-and-stop-where-it-is-unclear.md)).
  Where the text, a chapter heading, the question a turn answers or the sharh
  make a reading clear, record it directly with its basis spans, for example the
  speaker of a bare `قَالَ` in a question and answer. Do not park it as an
  inference, and do not leave a gap a reader would not see. An Inference file is
  for what the text does not present. Where sources contradict each other or the
  text stays open, record each reading as an attributed claim and pick none.
  Stop and ask only for an open or contradictory text, a schema change, or an
  irreversible or outward action. For anything else, record your reading and list
  it in the work's `summary.md`.
- **An extraction covers the whole entry.** Rebuild the entry word for word
  from its pieces before reporting it checked.
- To answer a question, follow the citation to its span or catalog selection
  and read the pages it names.
- Before saying a Siyar unit is parsed, run `npm run graph:coverage -- --model <unit>` and put its
  counts (sentences, covered, not modeled, unresolved names) in the work's `summary.md`.
  Every sentence is either covered by a span or listed as not modeled; none is silently
  dropped.
- Run `npm run graph:validate -- --only=model`, `npm run graph:validate -- --only=integrity` and `npm run graph:validate -- --only=catalog`.
  `npm run graph:inspect -- --report=ledger` lists values whose evidence is owed.
- Visit every legacy value for the subject. Cite it when the text supports it,
  keep `legacy-unreviewed` where the source is silent, and flag contradictions
  in the work's `summary.md`. Check conflicting readings against the original.
- Publication and scholarly review are independent. Only the owner's explicit
  instruction authorizes marking a claim reviewed after comparison with its
  source. Discussing corrections or approving publication gives no such instruction.
- Record data at whatever review status is honest and let it be visible; review
  status never hides data (`docs/adr/0008-separate-review-from-visibility.md`).
  Leave an unknown structured value unset rather than inventing one.
- **The source text is the book; the app structures a selection from it.** The
  account pages are authoritative and are never edited or removed to reflect a
  change in what the app models. Removing a claim removes a selection, never the
  passage it selected from.
- **Author a claim only when it backs a value the model holds today**: a profile
  field, a title assignment, a participation, an event link, or a person
  relation. The source pages preserve the rest of the entry.
- One citation record holds one meaningful selection from one source account.
  Page turns, extracted paragraph boundaries, and footnote placement do not
  create citations: join fragments that belong to the same selection and use a
  page range when it crosses printed pages. Mark omitted intervening text with
  an ellipsis. Keep separate records only for genuinely distinct evidence, such
  as competing reports; omit fragments that repeat support without adding
  information. Prefer the shortest complete sentence or self-contained clause
  that proves the value; never stop mid-word or mid-phrase. Include enough text
  to make the support intelligible, but no material unrelated to the value.
- Profile citations link to Namaq's source reader. Do not repeat a digital-host
  link beside every citation; each reader page links to its corresponding host
  page after the editor's footnotes.
- Competing accounts are kept as separate attributed claims **only where the
  model holds the value they compete over**, such as two death years. A
  disagreement about something the app does not record stays in the source
  pages, where it already is.
- Transmission chains stay in the source text. A person mentioned only as a
  narrator does not become a graph node or an edge.

## Content sources

- Companion (صحابي) names/biographies are sourced from *سير أعلام النبلاء*
  (al-Dhahabi) in the مؤسسة الرسالة edition on Shamela. It carries the editor's
  footnotes, which other hosts drop, and its printed page numbers are the ones
  every citation records.
  - Book, with its فهرس الموضوعات for enumerating entries without paging
    through the text: https://shamela.ws/book/10906. `npm run graph:inspect -- --report=search
    <term> [<term> ...]` searches a partial, hand-discovered subset of
    that فهرس tree rather than fetching pages one at a time; a miss there
    doesn't mean the subject is absent from the book, only that their index
    page isn't in the known set yet.
  - A page is `https://shamela.ws/book/10906/<id>`, and the id runs
    monotonically through the whole edition. That makes it the check on a
    declared volume or printed page, never a fact about the source itself
    ([ADR 0011](docs/adr/0011-classify-the-role-of-cited-evidence.md)).
  - **Shamela's `الجزء` labels the Siyar's own parts and does not count the two
    sira volumes and the caliph volume bound before them, so its `الجزء ٢` is
    this edition's volume 5.** Three batches recorded the label as the volume
    before this was written down.
  - Extraction proceeds in batches (currently batches of 10), following
    the book's own ordering, and checks each name against the person records
    in `data/entities/people` before treating it as new.
- الصحابة are the only subjects in scope. The Siyar's الطبقة الأولى is a death
  cohort rather than a category, so following the book's ordering runs past them
  into كبار التابعين twice. Skip those two runs, except a subject whose صحبة
  another work holds: a contested Companion is taken in and the contest recorded,
  never dropped for being contested. The table in
  [docs/data-pipelines.md](docs/data-pipelines.md) gives the
  pages and says what waits on what.

## UI

- The app is Arabic only.
- New app UI works in light and dark through the palette tokens in
  `mobile/src/lib/palette.ts`.
- Every link that leaves Namaq (a Shamela citation, a source on /sources or
  /attributions, Quranpedia, archive.org) goes through `ExternalLink`:
  `src/components/common/ExternalLink.tsx` on the website,
  `mobile/src/ui/ExternalLink.tsx` in the app (or its `openExternal`
  for a settings row that draws the same mark itself). It ends the text with a
  small out-of-site mark (lucide `SquareArrowOutUpLeft`, mirrored in English) in
  the link's own colour, so a reader knows before tapping that the link leaves
  the app. Internal links stay plain `next/link` or app navigation, with no mark.
  `ExternalLink.test.tsx` fails on a raw `target="_blank"`, `href="http…"` or
  `Linking.openURL` anywhere else.
- Use a shared button component with optional icon support; extend the existing
  component, or add one if none exists. Add recognizable icons when they clarify
  an action at a glance. Keep text labels for clarity, give icon-only buttons
  accessible names, and follow the app's existing icon style and RTL direction.
- Everything tappable gives the finger at least 44 × 44 points (owner,
  2026-11-19), counting its box and hit slop, never by making the icon bigger.
  Build presses from `Tap`/`Button`, which reach the floor on their own. Hit
  slop cannot reach past a parent that clips (`overflow: hidden`) or, on
  Android, past the parent's bounds: there, give the box itself 44 points.
- A bar over the reader's page floats (`FloatingBar`): the page never shrinks
  for it, it goes wherever it is dragged and stays there, and it folds into a
  circle (owner, 2026-11-19).

## Website (release 2)

These rules are for the website in `src/`, frozen until release 2. The app's pieces
are in `mobile/src/ui/README.md`.

- Every action button goes through `src/components/common/Button.tsx` rather
  than repeating Tailwind classes inline. Pick `variant` (`primary` for the
  filled terracotta call to action, `outline` for everything else), `size`
  (`sm`/`md`/`icon`), and `active` for a control that stays pressed; pass
  `href` to render a `next/link` that looks identical, so a link and a button
  sitting side by side match. Reach for `className` only for layout
  (`shrink-0`, width), never to restyle the button itself.
- This covers controls that read as buttons. Switches (`Toggle`, `SlideSwitch`, the
  analytics pill), the icon switchers for theme and language, the cookie
  banner, and the slider's dot indicators are deliberately separate: they are
  different controls with their own semantics and design language, and folding
  them in would change how they look and what they announce.
- Rows in a suggestion or node list are buttons for the keyboard, not controls
  that read as buttons: they stack multiple lines, fill their row, and carry no
  border. The existing ones stay plain `button` elements, counted in the
  guard's baseline; a new list gets a shared row piece (see "Shared first").
- Every button carries an icon beside its label, from `lucide-react`. Pick one that names the action rather than decorating it, and reuse the
  icon an action already has elsewhere (Start over and Reset share the rotate
  arrow, View profile shares the person). A horizontal arrow has to be mirrored
  by writing direction, so that back points the way the reader came in Arabic as
  well as English (see `src/components/common/Pagination.tsx`); a vertical arrow
  needs no such care.
  A picker whose buttons are short codes, such as the ayah references on the qira'at
  page (`36:35`), carries no icon: the code is the label.
- Titles and other short labelled chips use `src/components/common/Badge.tsx`
  (`size="sm"` inside dense panels), so a title looks the same on a profile
  page and in the graph panel.
- New user-facing text needs both `en` and `ar` variants — either add both to
  `src/components/language/translations.ts` or follow the existing
  `language === 'ar' ? ... : ...` pattern used inline.
- New UI should support both light and dark themes (Tailwind `dark:`
  variants), matching the rest of the site.
- Component tests that touch `next/navigation` need a reactive mock —
  `useSearchParams()` must return a stable reference per unique search
  string (memoize it), or dependency-array-based effects will misbehave
  in ways that look like real bugs but aren't. See
  `src/components/graph/GraphSearch.test.tsx` for a working pattern.

## Documentation

- Code owns implementation details. Keep ADRs and decisions, provenance, and
  necessary operational instructions. Give each rule one authoritative home
  and link to it. Remove stale or duplicated narration when changing an area.
- Read [docs/palette.md](docs/palette.md) before changing the theme or UI.
  App colours live only in `mobile/src/lib/palette.ts` (see Writing); website colours
  only in `src/app/theme.css`.
- Put records of engineering challenges in [docs/records](docs/records/README.md). Keep Namaq
  decisions needed by contributors in ADRs and docs in this repository.
- Audit affected frontend tests as keep, rewrite or remove. Protect important
  behavior against plausible regressions, including navigation, input, error
  recovery and accessibility. Remove incidental styling assertions and
  redundant tests only after identifying the coverage they provided.
- Update `README.md` when project purpose or documentation links change.
  Keep setup instructions in `docs/local-setup.md`.

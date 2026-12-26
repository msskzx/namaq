# The prophets' stories

Owner, 2026-12-24 (issue #1882, part of #1871). A prophet's story is told from a book, never from us, and each ayah
is a scene. It replaces the table of events by surahs, which stays in the code only until every prophet is told.

## The page

- «قصص الأنبياء» shows the told prophets as picture cards, in the order of `PROPHETS`. The Prophet's ﷺ card opens «قصص السيرة».
- A prophet's page has one layout and no tabs (owner, 2026-12-24): the picture, the name, and two buttons. «شاهد القصة»
  opens the scenes full screen from the first one, and the next one comes from below as in every scene of «مشاهد».
  «اقرأ القصة» opens the same scenes as text on a page of its own: the ayah, then the book's words.
- «المشاهد» is a sideways row of tall cards, one for each scene that has a drawing. The ayah's own words are on the
  picture, and a tap opens that scene. A story that names nothing visible has no such row, and its cover is its plain colour.
- «القصة في سور القرآن» has a row for each surah that tells the story, with its ayat, how many they are, and a bar for
  their number beside the longest. A row opens to the scenes it tells, each in that surah's own words, and to the mushaf.
  A scene belongs to a surah when its ayah or one of its `others` is there, so `others` holds every ayah Ibn Kathir quotes
  for the scene. A surah that no scene quotes opens to the mushaf alone.
- After it comes what al-Bukhari narrates about the prophet.
- An ayah's page shows each scene that holds the ayah: its picture, Ibn Kathir's words, and the way into the scene (owner,
  2026-12-24: everything is linked to everything). A moving scene of «مشاهد» whose ayat are all in a story shows on the
  prophet's page too. The app's search finds a prophet by name or by the words of the scenes.
- Ibn Kathir tells three pairs together, so each pair has one page under both names: `toldWith` in `PROPHETS` sends
  Ya'qub to Ishaq, Harun to Musa and Yahya to Zakariyya.
- A long story has the chapters of the book. `headings` cuts each one from its page and lists its scenes. The text page
  prints the heading above its scenes, and the full-screen dots show only the chapter being read.

## The words

- Ibn Kathir, «البداية والنهاية», edited by Abdullah al-Turki (Dar Hajr), turath book 4445. In each story he gathers the
  passages of the surahs and tells it in the order of events, so the scenes follow him.
- `data/quran/prophetStories/<slug>.json` names the ayat and points to the book's words by volume, page, first words and
  last words. `scripts/quran/buildProphetStories.ts` cuts them from the pinned book. It fails when a span is not found
  exactly once, or when the book does not quote the ayah within two pages (`at` names another page).
- Every span is compared with the scan of the printed edition. Where our copy differs, `print` holds our words and the
  printed ones, and the print wins. The scans are `https://files.turath.io/pdf/shamela/bn01.pdf` and `bn02.pdf`, and a PDF
  page's number is the printed page's number.
- A span keeps its speaker. When Ibn Kathir reports what others said, it opens at their name («قال أهل التفسير»), so the
  words never read as his own. A span also holds the words it explains, and never points at something it leaves out.
- A scene that Ibn Kathir explains only with a hadith of al-Bukhari quotes al-Bukhari's own text and names him.
- Full screen, a scene also explains the words that need it, from Ibn Qutaybah or al-Sa'di, as the other scenes do
  (`shared/quran/prophets/meanings.json`).
  It holds the word's place in its ayah, `count` when the phrase is longer than one word, and the meaning. The words
  themselves come from the mushaf, never from this file.
- Full screen, Ibn Kathir's words open from a button. A scene with `beside` shows them under its ayat instead. Zakariyya's third scene has it
  (owner, 2026-12-26): Ibn Kathir stops inside the du'a of Maryam to say what moved him to ask, and without that sentence the change of surah has no reason.
- Weak reports, disputed details and reports from the People of the Book stay in the book.

## The pictures

- A picture draws only what the scene's words name. `picture.words` holds those words, and the builder looks for them in
  the scene. `picture.draws` says what is drawn.
- A scene that names nothing visible has no drawing of its own. In «شاهد القصة» the last drawing stays behind it, faint,
  so a run of such scenes isn't empty, and a story opens on its cover (owner, 2026-12-25). `filmPicture` chooses it.
  `plainAt` lists the scenes that go back to the plain colour, because that drawing would say something the ayah doesn't:
  the queen's throne behind «رب العرش العظيم» (27:25), bare clay behind al-Janna (2:35), the palm behind «وما صلبوه» (4:157).
  Everywhere else, and in a story with no drawing at all, such a scene is its plain colour (`plain`), with no place and no time of day.
- No people, no animals, nothing of the unseen. Each prophet's story has a style of its own.
- Files: `mobile/assets/prophets/<slug>-<surah>-<ayah>.webp`, 1080×1920, with a calm dark area at the top for the ayah.
  When a scene starts inside its ayah, the name ends with its first word's number: `yunus-21-87-10.webp`.
  `mobile/src/components/prophets/pictures.ts` gives each one its `focus`, the height a cropped card centres on.

## Adding a prophet

Add the story's JSON (a story written in two files is `<slug>.json` and `<slug>-2.json`, joined in that order), its pictures and its entry in `pictures.ts`, then run
`npm run graph:build -- --artifact=quran:prophet-stories`. The general tests cover it, so a story adds no test.

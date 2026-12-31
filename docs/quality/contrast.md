# Text colour contrast

Owner, 2026-11-30 and 2026-12-01. Every text colour in the phone app comes from the palette, and a test checks the
palette against WCAG 2.2. The owner asked for well-known standards only, and for better colours, not exceptions.

## The rule

WCAG success criterion 1.4.3: text is at least 4.5:1 from what it sits on.

`mobile/src/lib/palette.test.ts` builds every palette the settings can produce (light and dark, each card tint,
each word-mark mode) through `paletteOf`, the function `usePalette` calls, plus the Rahman scene's palette. It
checks, from the role of each token in `ROLE` (`mobile/src/lib/palette.ts`):

- every `text` token on every `surface` (paper, deep paper, card, and the glass bars laid over paper), and on
  every `TINTS` entry (a tree path box, an isnad level), the mixes code draws behind text;
- the text tokens each `WASHES` entry names, on that see-through wash laid over paper and card (a picked chip,
  a marked reading, a selected paragraph). `LINE_WASHES` hold lines only and are not checked as backgrounds;
- the ink on every `band` (`bands.*` and `marks.*`). A see-through band is laid over each surface first;
- each fill with the text drawn on it (`ON_FILL` in `palette.ts`): `onAccent` on `accentFill`, `onHighlight` on `highlight`;
- `onTint` on every text token, for a chip filled with a content colour (a kind of tie in «العلاقات»).

There is no exception list. A colour that falls short is changed.

## The accent (owner, 2026-12-05; green since 2026-12-08)

The pale rose in dark mode was doing six jobs at once, and it filled buttons with dark text. Apple's guidance is to keep
one colour for things you can tap and not to give one colour several meanings, so:

- The accent is the green of sundus («عَٰلِيَهُمۡ ثِيَابُ سُندُسٍ خُضۡرٞ», al-Insan 21; owner, 2026-12-08), in place of the
  wine and rose.
- A filled control (button, round icon button, selected tab or chip, toggle, picker row) uses `accentFill`, the deep
  sundus green, with `onAccent` white text in both themes. A toggle's knob is `onAccent` too, as on iOS. Every fill,
  chosen item or action, has a 1pt `accent` edge (owner, 2026-12-05), through `fillStyle` (`mobile/src/ui/fillStyle.ts`)
  or the shared control itself: the fill is 2.4:1 on the dark page, and WCAG 1.4.11 asks 3:1 for a state. The test
  checks that edge.
- `accent` is a line colour, never text (owner, 2026-12-08: no green text): edges, thin bars, rings, dots
  and small icons of what is tappable or selected. Its words are ink: a selected tab, chip or row says so by its fill,
  its edge, its icon or a bolder weight. Links are ink, with the out-of-app mark where they leave the app. Its role in
  `ROLE` is `line`, so `quality/palette-colours` rejects it as a text colour.
- A picked quiz choice, before «تحقق», is filled with the selection yellow (`bands.mark`) under ink, as a selected ayah
  is (owner, 2026-12-08): yellow means what you picked now.
- Apart from Quran quotes, the only coloured words are a right answer, `green` (the olive of a bookmark) with its ✓, and
  a wrong one or an error, `miss`, a wrong answer with its ✗. A word said wrong in voice recitation is `misread`, the red of `bands.forgot`
  made light or dark enough to read as letters (owner, 2026-12-31).
- `miss` is the rose: a wrong answer (with its ✗), a forgotten ayah's number and «نسيتها», and an error message. Before
  the green accent these used `accent`, so a wrong answer was drawn in the colour of a button.
- A bookmarked ayah keeps its olive band (`bands.saved`, owner 2026-12-08), apart from the sundus of the buttons.
- Headings are ink; their size and weight mark them.
- Quran words quoted inside a book's text use `quote`: cream in dark mode, a warm brown in light mode.

## Tajweed letters are the one coloured text in an ayah

Owner, 2026-12-25. With the tajweed switch on, single letters take a colour of `palette.tajweed`, each at least 4.5:1 on
every surface. Colour is the only sign here, as in printed tajweed mushafs, so the switch is off by default and the settings
hold the key. A word on a band keeps its colours (owner, 2026-12-29): while the switch is on, `tajweedBands` draws the bands
quieter and a picked word as a darker shade of the same band, so each colour stays at least 4.5:1. See [tajweed-colours.md](../tajweed-colours.md).

## Marked words are bands

A word is never told apart by its text colour (WCAG technique G183 asks for a second sign, and no colour can be
4.5:1 on paper and 3:1 from the ink at once). A marked word keeps the ink and gets a band behind it
(owner, 2026-12-01). One exception: a word said wrong in voice recitation is written in `misread` with no band, because the
rose band means forgotten and saying a word wrong is not forgetting it (owner, 2026-12-31). The bands:

| Band | Meaning |
| --- | --- |
| `marks.exact` blue | the same word in the other ayat |
| `marks.written` olive | the same word, spelled differently |
| `marks.root` purple | a word from the same root, in all ayat or some |
| `bands.mark` yellow | the selected ayah, highlighted or explained words, and words a page points to: the sworn word in the oaths, words two ayat share, search hits, a quiz's marked words (owner, 2026-12-05: not rose text). The `marks.*` tones stay for the mutashabih marks in the tree, the matrix and compare cards |
| `bands.word` deeper yellow | the pressed word, the chosen word in «كلماتها» |
| `bands.forgot` dark wine, pale rose in light mode | a forgotten ayah, only that; the same shade with the tajweed colours on or off (owner, 2026-12-31) |
| `bands.saved` green | a saved ayah or saved words («احفظ» takes a word, a few words or the ayah, as «نسيت» does): a band over them in the mushaf, the circle behind its number elsewhere; lowest of the mushaf bands (playing, selected and forgotten cover it) |
| `bands.here` pale green | the row where the reader is in a list, with an accent edge (`hereRow`); never behind words |

Light bands are soft so the black ink reads; dark bands are deep so the white ink reads. Any text on a band is
drawn in ink: `AyahFlow` sets it whenever a run has a background, and the tree, the balagha runs and ayah
numbers on a mushaf band do the same. A word the recite check grades keeps its grade colour and drops its band. The videos draw the same bands (`SceneWord.band`, `drawAyat` in shared/video/compareVideo.ts).

Adjacent words of one tone share one band (owner, 2026-12-01: "these words should not be disconnected"). Two neighbouring bands of different tones meet halfway across the space between the words, with square corners where they meet (owner, 2026-12-02: no space between highlighted words). Every place joins them through `bandRuns` / `bandJoins` in `shared/quran/quranText/bands.ts` or `WordBand`. Two things keep it so:

- A screen hands `AyahWords` a kind (`mark`, `lit`, or `chosen` for the chosen word), never a colour: `WordLook` has no `backgroundColor`. Band and mark colours are read only in `src/lib/`, the Quran text module and `WordBand`; elsewhere `quality/band-colours` fails, and the colour comes from `@/lib/marks` (`markTone`, `bandTone`, `modeTones`).
- A row of `AyahFlow` holds only `AyahWords` and `RowItem` (blanks, badges) and throws on anything else, and a word inside a `RowItem` throws too, so no wrapper can hide a word from the join. A word that needs a box of its own (the matrix measures each word) passes `box`.

The band against the card it sits on (1.4.11, 3:1) is not checked: in light mode it forces bands too dark for
black ink, which the owner rejected.

The row where the reader is in a list (owner, 2026-12-02: a soft accent band, app-wide) is the one place 1.4.11 is
checked. A pale band can't reach 3:1 from the page, so `hereRow` (`mobile/src/ui/hereRow.ts`) adds an accent edge on
the row's start side, and `palette.test.ts` checks that edge at 3:1 from every opaque surface (paper, deep paper, card, the tints) and the row's ink, muted and
accent text at 4.5:1 on the band (`hereTones` in `mobile/src/lib/marks.ts`).

## The lint rule

`quality/palette-colours` (`shared/lint/quality.mjs`) runs on `mobile/src`, except `lib/palette.ts` and tests.

- It fails on a colour written in code: a hex value, `rgb()`, `hsl()` or another colour function, anywhere in a
  string, and a CSS colour name (`white`, `red`) in a colour property. `transparent` is allowed. Shadows,
  scrims and drawing colours live in `palette.ts` too (`SHADE`, `QIBLA_ART`, `SEA_ART`).
- It fails when a style's `color`, `textDecorationColor` or `placeholderTextColor` uses a palette token that is not a
  text token, such as `palette.rule` or `palette.card` (also through `shared.palette.rule` or `palette['rule']`),
  because the test does not check that token as text. The text tokens are listed in `mobile/eslint.config.js`. A
  test fails if that list and `ROLE` disagree.
- It fails on a see-through palette colour made in code (`${palette.ink}1a`) as a text or background colour: use
  `washOf` or `tintOf` from the palette, where the test sees it.

A new token needs a role in `ROLE` or the typecheck fails. A text token is checked against every surface as
soon as it is added.

What the rule cannot see: a token reached through an alias or destructuring (`const { rule } = palette`), and
colours in canvas code (the videos). Review covers those, and axe (below) will measure what a screen draws.

## Later

axe's `color-contrast` check in the app's UI tests, which measures what a rendered screen draws.

# Text colour contrast

Owner, 2026-11-30 and 2026-12-01. Every text colour in the phone app comes from the palette, and a test checks the
palette against WCAG 2.2. The owner asked for well-known standards only, and for better colours, not exceptions.

## The rule

WCAG success criterion 1.4.3: text is at least 4.5:1 from what it sits on.

`mobile/src/lib/palette.test.ts` builds every palette the settings can produce (light and dark, each card tint,
each word-mark mode) through `paletteOf`, the function `usePalette` calls, plus the Rahman scene's palette. It
checks, from the role of each token in `ROLE` (`mobile/src/lib/palette.ts`):

- every `text` token on every `surface` (paper, deep paper, card, and the glass bars laid over paper);
- the ink on every `band` (`bands.*` and `marks.*`). A see-through band is laid over each surface first;
- `onAccent` on every text token used as a fill (buttons, tag chips);
- `onHighlight` on `highlight`.

There is no exception list. A colour that falls short is changed.

## Marked words are bands

A word is never told apart by its text colour (WCAG technique G183 asks for a second sign, and no colour can be
4.5:1 on paper and 3:1 from the ink at once). A marked word keeps the ink and gets a band behind it
(owner, 2026-12-01):

| Band | Meaning |
| --- | --- |
| `marks.exact` blue | the same word in the other ayat |
| `marks.written` olive | the same word, spelled differently |
| `marks.root` purple | a word from the same root, in all ayat or some |
| `bands.mark` yellow | the selected ayah, highlighted or explained words |
| `bands.word` deeper yellow | the pressed word, the chosen word in «كلماتها» |
| `bands.forgot` rose | a forgotten ayah, only that |
| `bands.saved` | the circle behind a bookmarked ayah's number |

Light bands are soft so the black ink reads; dark bands are deep so the white ink reads. Ayah numbers on a band
are drawn in ink. The videos draw the same bands (`SceneWord.band`, `drawAyat` in shared/video/compareVideo.ts).

The band against the card it sits on (1.4.11, 3:1) is not checked: in light mode it forces bands too dark for
black ink, which the owner rejected.

## The lint rule

`quality/palette-colours` (`shared/lint/quality.mjs`) runs on `mobile/src`, except `lib/palette.ts` and tests.

- It fails on a colour written in code: a hex value, `rgb()`, `hsl()` or another colour function, anywhere in a
  string, and a CSS colour name (`white`, `red`) in a colour property. `transparent` is allowed. Shadows,
  scrims and drawing colours live in `palette.ts` too (`SHADE`, `QIBLA_ART`, `SEA_ART`).
- It fails when a style's `color` uses a palette token that is not a text token, such as `palette.rule` or
  `palette.card`, because the test does not check that token as text. The text tokens are listed in
  `mobile/eslint.config.js`. A test fails if that list and `ROLE` disagree.

A new token needs a role in `ROLE` or the typecheck fails. A text token is checked against every surface as
soon as it is added.

What the rule cannot see: a colour computed at run time passed as text. One place is frozen in
`mobile/eslint-suppressions.json`: the faint letters drawn in the rule colour in the branch tree.

## Later

axe's `color-contrast` check in the app's UI tests, which measures what a rendered screen draws.

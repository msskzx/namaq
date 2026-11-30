# Text colour contrast

Owner, 2026-11-30. Every text colour in the phone app comes from the palette, and a test checks the palette
against WCAG 2.2. The owner asked for well-known standards only, never a threshold picked by eye.

## The two checks

`mobile/src/lib/palette.test.ts` builds every palette the settings can produce (light and dark, each card
tint, each word-mark mode) through `paletteOf`, the function `usePalette` calls, plus the Rahman scene's
palette.

1. Text on what it sits on, WCAG success criterion 1.4.3: at least 4.5:1. The pairs come from the role of
   each token in `ROLE` (`mobile/src/lib/palette.ts`):
   - every `text` token on every `surface` (paper, deep paper, card, and the glass bars laid over paper);
   - the tokens `BAND_TEXT` names on each highlight band (the colours a mushaf line draws: ink, ayah numbers,
     the forgotten number, typing grades). A see-through band is laid over each surface first;
   - `onAccent` on every text token used as a fill (buttons, tag chips);
   - `onHighlight` on `highlight`.
2. A colour that marks a word among ink words, WCAG technique G183: at least 3:1 from the ink. `WORD_TONES`
   lists these tokens: word marks, the branch colours (green, purple), the tree slots, and amber for a
   mistyped word.

With today's ink and paper no colour can pass both checks. In light mode a word colour needs a relative
luminance of at least 0.171 to be 3:1 from ink and at most 0.141 to be 4.5:1 on paper; dark mode has the same
gap the other way. G183 is written for this case: the word needs a second sign besides its colour (an
underline, a heavier weight, a band). Until a word colour has one, it stays on the frozen list.

## Frozen lists

The pairs that fell short on 2026-11-30 are listed in the test (`KNOWN_BELOW_MINIMUM`, `KNOWN_TOO_CLOSE`).
The test fails when a new pair falls short and when a listed pair passes, so the lists can only shrink.
Each entry names the theme, both colours and the ratio. Fix the colour, then delete its line.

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

What the rule cannot see: a colour computed at run time, such as `blend(palette.muted, palette.card, 0.5)`,
passed as text. It flags such a call only when one of its tokens is not a text token. Two places were frozen in
`mobile/eslint-suppressions.json` on the first day: the faint letters drawn in the rule colour in the branch
tree, and the neighbour ayah words in the compare card, faded toward the card colour.

## Later

axe's `color-contrast` check in the app's UI tests, which measures what a rendered screen draws.

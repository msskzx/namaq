# One sheet for an ayah

First asked by the owner, 2026-12-03 (thread «Move between ayah sheets without closing», sketch option أ١).

## The sheet is the long-press menu (owner, 2026-12-29)

A long press opens `AyahMenu` (`mobile/src/components/AyahMenu.tsx`), the same sheet on every page, instead of a floating
menu of up to seventeen buttons (thread «Find UI issues across the app», design D). Nothing is dimmed, and the page moves
up so the ayah stays above it (`ui/pageLift.ts`).

It has three heights (owner, 2026-12-30: the first look showed too much). It opens small, with the band of actions, the
sections' tabs and the first line under them. Pulling it up brings it to a little over half the screen, then up
to just under the clock. A tap on a section or on that first line raises it to half. Pulling down goes back a height, and closes it from
the smallest. With a screen reader on, it opens at half. From the top:

- «صفحة الآية» on the right (not on the ayah's own page), the ayah's name in the middle, the close button on the left.
- Number chips, when the card pressed holds more than one ayah.
- A band of actions. «المصحف» is first outside the mushaf, then استمع، سمّع، نسيت، احفظ، دوّن، انسخ، شارك. The sheet closes itself after each.
- The sections' tabs, open on التفسير, or on المواضع when several words are picked.

Sheets, and a quiz before its answer, have no menu inside them; the book reader keeps
its small floating menu.

## The sections in one sheet (owner, 2026-12-03)

The long-press menu's reading items (التفسير، الإعراب، المعنى، البلاغة، القراءات، المتشابهات، المقارنة، المواضع) open one
sheet, `AyahSheet` (`mobile/src/components/AyahSheet.tsx`), at the item pressed. A strip of the same sections, icon over
name as in the menu (`StripTabs` with `icons`), sits under the band; tapping a section, or swiping the sheet sideways,
changes the section in place. The sections are pages of the shared `ui/Pager` (R0078): the next section comes in under the finger and lands whole. The menu and the mushaf host the same sheet, so the sections and their order are the menu's.

The word sections (الإعراب، المعنى، المواضع) share one sliding row of the ayah's words as chips (`WordChips` with `oneRow`, owner 2026-12-30; the i'rab look the owner
likes). The picked word stays picked across sections. The sheet keeps one height (`tall`), so switching does not jump.

Swipe is off on المتشابهات (`Pager`'s `locked`), whose tree pager swipes between trees itself; the strip still switches there.

The sheet is for looking and coming back (the sheet/page rule in `mobile/src/ui/README.md`). The ayah page draws each
section inline and its «افتح» goes to a page, not this sheet.

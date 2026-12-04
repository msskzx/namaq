# One sheet for an ayah's sections

Owner, 2026-12-03 (thread «Move between ayah sheets without closing», sketch option أ١).

The long-press menu's reading items (التفسير، الإعراب، المعنى، البلاغة، القراءات، المتشابهات، المقارنة، المواضع) open one
sheet, `AyahSheet` (`mobile/src/components/AyahSheet.tsx`), at the item pressed. A strip of the same sections, icon over
name as in the menu (`StripTabs` with `icons`), sits under the handle; tapping a section, or swiping the sheet sideways,
changes the section in place. The sections are pages of the shared `ui/Pager` (R0078): the next section comes in under the finger and lands whole. The menu and the mushaf host the same sheet, so the sections and their order are the menu's.

The word sections (الإعراب، المعنى، المواضع) share one row of the ayah's words as chips (`WordChips`, the i'rab look the owner
likes). The picked word stays picked across sections. The sheet keeps one height (`tall`), so switching does not jump.

Swipe is off on المتشابهات (`Pager`'s `locked`), whose tree pager swipes between trees itself; the strip still switches there.

The sheet is for looking and coming back (the sheet/page rule in `mobile/src/ui/README.md`). The ayah page draws each
section inline and its «افتح» goes to a page, not this sheet.

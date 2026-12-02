---
title: "A line that fits its box is measured unbounded"
summary: "A typed word in a recite box showed «الار…» on iOS because the box keeps the hidden word's width and the line was cut to one line; the fix shrinks the line to its box, which needs the text's natural width measured outside the box and a size that ui/Text does not round."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "In the mushaf's write mode a box keeps the hidden word's width (the page line is laid out from the mushaf's word widths), and the typed word is drawn in Amiri over it with numberOfLines={1}. On the owner's iPhone «الارض» in the box of «ٱلۡأَرۡضِ» (الشورى ٥) showed «الار…». The web build fitted the same word with a pixel to spare, so only wider letters show the cut there."
approach: "Letting the box grow would push the page line past its measured width, so the line shrinks instead. Its natural width is read from a copy of the text inside a 0×0 clipped View holding a 10 000-wide row: Yoga lays out an absolute Text in a column at most the column's width (layoutAbsoluteChild in yoga/algorithm/AbsoluteLayout.cpp), which would report the room, never more; inside a wide row the Text is measured at its natural width (checked in yoga-layout 3, Errata All and None). The size is then size × room ÷ natural. Two web findings: ui/Text rounds every UI font size to whole pixels after UI_SCALE, which could round a fitted size up past the room, so FitLine sets the Amiri family and scaled size itself (ui/Text leaves a style with a fontFamily alone); and react-native-web's onLayout reports offsetWidth, rounded to whole pixels, so the room and the natural width can each be half a pixel off: a line fitted exactly still drew «…» on the web, so the fit leaves one pixel."
outcome: "solved"
conditions: "react-native 0.88 (Fabric), react-native-web for the e2e build; Amiri UI font. 2026-12-02."
evidence: "mobile/src/ui/FitLine.tsx; mobile/src/components/quran/text/WriteBoxes.tsx; e2e/app/mushaf.spec.ts (typed words show whole, fails on the old box); the owner's screenshot of الشورى ٥"
implication: "To fit text to a box, measure its natural width outside the box's width (a wide row in a clipped 0×0 View), not with an absolute Text in the box. Never let ui/Text round a size computed from a measure. Never clip a typed or quoted word with «…»."
date: "2026-12-02"
topics: ["mobile","ui-rtl"]
buildsOn: ["R0030","R0074"]
---

The e2e test types a wide wrong word (سمسمس) into the box of «ٱلۡأَرۡضِ», since the web build fits the right word with room to spare and would not catch the cut otherwise.

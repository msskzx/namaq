---
title: "A row that grows inside a spread line needs its own basis"
summary: "On iOS a banded run of Quran words took the whole line and pushed the words after it off the line; React Native's Yoga keeps the legacy rule that stretches a row's flex basis when its children grow, so the run is given its words' width as basis."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "The owner saw «كلماتها» and «البلاغة» on البقرة ٢٥٣ on his iPhone with a yellow band across whole lines, the words in it spread apart, and the words after it missing or cut at the edge. The web build drew the same ayah correctly. QuranLines draws a run of words of one tone as a row View with the band colour; in a spread (justified) line that row grows (flexGrow = its inner gaps) and its inner gaps grow too."
approach: "Laid the line out in yoga-layout 3 with Errata.None and with Errata.All (React Native's default). With None the run got its words plus its share of the free space; with All the run took the line's full width and every child after it sat past the edge. Yoga's StretchFlexBasis erratum measures a row whose children have flexGrow at the full available width when it computes the row's flex basis. Giving the run an explicit flexBasis (its words' measured widths, without gaps) made both modes agree. A second bug followed on 2026-12-02 (فصلت ١٥, choosing «الأرض» after «عاد»): a run that grew from one word to two kept the one-word width and its words overlapped. Fabric marks a View dirty with setDirty on a props update, which does not clear Yoga's computedFlexBasis, and Yoga reuses a cached basis whenever flexBasis is definite (CalculateLayout.cpp, computeFlexBasisForChild). The run View is now keyed by its start and its basis, so a run whose basis changes is a new node."
outcome: "solved"
conditions: "react-native 0.88 (Yoga with legacy errata on by default); expo web uses the browser's CSS flexbox, which has no such erratum. 2026-12-02."
evidence: "mobile/src/components/quran/text/QuranLines.tsx (the run's flexBasis); the owner's screenshots of البقرة ٢٥٣ in «كلماتها» and «البلاغة»"
implication: "A View with flexGrow children, itself growing inside a row, needs an explicit flexBasis on native. The web build (npm run phone) cannot show this; check such a layout in yoga-layout with Errata.All, or on the phone."
date: "2026-12-02"
topics: ["mobile","ui-rtl"]
buildsOn: []
---

The run's basis is the sum of its words' widths, not its span with gaps: the outer
spacers start at zero, so a basis with gaps would give the gaps inside a run more
room than the gaps between runs.

A View whose definite `flexBasis` can change while it stays mounted keeps its old basis on
native; give it a key that changes with the basis.

## Tried

- `experimental_layoutConformance="strict"` on the line → also fixes it, but changes the layout rules for the
  whole subtree; not taken

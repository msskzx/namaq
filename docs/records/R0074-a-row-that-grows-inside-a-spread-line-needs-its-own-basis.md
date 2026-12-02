---
title: "A row that grows inside a spread line needs its own basis"
summary: "On iOS a banded run of Quran words first took the whole line (Yoga's StretchFlexBasis erratum), then, given a flexBasis, kept a stale width when its words changed (Fabric leaves Yoga's cached basis); a definite width on the run fixes both."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "QuranLines draws a run of words of one tone as a row View with the band colour; in a spread (justified) line that row grows (flexGrow = its inner gaps) and its inner gaps grow too. First (البقرة ٢٥٣, «كلماتها» and «البلاغة») the band crossed whole lines and the words after it were missing or cut at the edge. After a flexBasis fix (#1307), choosing «الأرض» after «عاد» on فصلت ١٥ made «عاد فاستكبروا» one run whose band kept the width of «عاد» alone, so its words overlapped «في». The web build drew both correctly."
approach: "Laid the line out in yoga-layout 3 with Errata.None and Errata.All (React Native's default). With All the run took the line's full width: the StretchFlexBasis erratum measures a row whose children grow at the full available width when computing its flex basis. A definite flexBasis fixed first render, but in CalculateLayout.cpp (computeFlexBasisForChild) a definite flexBasis is used only while computedFlexBasis is undefined, and Fabric dirties a View on a props update with setDirty, which keeps that cache (only Node::markDirtyAndPropagate clears it). So a mounted run kept the basis of its first layout. A definite width takes the next branch, which sets computedFlexBasis on every pass, and flexGrow still grows the View past it. The run gets width = its words' measured widths (no gaps) in spread lines."
outcome: "solved"
conditions: "react-native 0.88 with Fabric (Yoga legacy errata on by default); expo web uses the browser's CSS flexbox, which has neither problem. 2026-12-02."
evidence: "mobile/src/components/quran/text/QuranLines.tsx (the run's width); react-native/ReactCommon/yoga/yoga/algorithm/CalculateLayout.cpp computeFlexBasisForChild; react/renderer/components/view/YogaLayoutableShadowNode.cpp (setDirty); the owner's screenshots of البقرة ٢٥٣ and فصلت ١٥; PRs #1307, #1308"
implication: "On native, a View that grows inside a row and holds growing children needs a definite size; give it width (or height in a column), not flexBasis, when that size can change while it stays mounted. The web build (npm run phone) shows neither problem; check in yoga-layout with Errata.All and read computeFlexBasisForChild."
date: "2026-12-02"
topics: ["mobile","ui-rtl"]
buildsOn: []
---

The run's width is the sum of its words' widths, not its span with gaps: the outer
spacers start at zero, so a width with gaps would give the gaps inside a run more
room than the gaps between runs.

## Tried

- `flexBasis` = the words' widths → right on first render (#1307), stale after the run's words change
- keying the run View by its basis, so a new basis mounts a new node → works, but remounts the run's
  words (VoiceOver focus) on every change; replaced by `width`
- `experimental_layoutConformance="strict"` on the line → also fixes the erratum, but changes the
  layout rules for the whole subtree; not taken

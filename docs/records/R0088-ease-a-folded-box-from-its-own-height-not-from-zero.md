---
title: "A folded box that is pinned at height 0 never opens on iPhone"
summary: "Folded's «طرق أخرى» opened on the web but stayed empty on the iPhone. SizeEase pinned its box at 0 while closed and relied on a layout event plus an animation to grow it. Now an empty box keeps its natural height instead."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "On the hadith page (Muslim 809 and every other hadith), tapping «طرق أخرى عند مسلم (١)» flipped the chevron but showed nothing on the owner's iPhone. The web build opened the routes as expected."
approach: "Folded mounts its children only while open, inside ui/SizeEase. SizeEase measured the closed box as 0, pinned the outer Animated.View at height 0 with overflow hidden, and then depended on the inner view's onLayout and a Reanimated height animation to grow it when the children mounted. Every other SizeEase caller (Fold, IbnRajab, the download card) has content from the start, so its box is never pinned at 0, and those callers work on the phone. SizeEase now never holds a fixed 0: an empty box is left unmeasured (natural height). A box that is closing animates to 0 and then goes back to unmeasured. A box that opens from empty takes its measured height at once, with no animation."
outcome: "solved"
conditions: "React Native 0.88 Fabric with Reanimated 4.7 on iOS, as seen in Expo Go. The web build grew the box on its own, so the UI tests never saw it."
evidence: "mobile/src/ui/SizeEase.tsx, mobile/src/ui/Folded.tsx"
implication: "Don't pin an animated size at 0 and wait for a layout event to undo it. Keep the natural size while there is nothing to measure, and animate only between two sizes you have already measured. Check a fold on the phone, not only on the web build."
date: "2026-12-18"
topics: ["mobile"]
buildsOn: []
---

The owner found it on Muslim 809's page right after the Kahf card linked there,
then saw the same on another hadith, so it was never about the data. The chevron
turned, which means the tap and Folded's state worked and only the box stayed shut.

---
name: namaq-motion
description: Motion for Namaq videos and app UI. Use only when making a share video (hadith, quiz, scene) or animating an app piece.
---
# Namaq motion

## Spirit
Calm, deliberate, وقار. Rich in transitions and choreography, calm in tempo. Borrow motion language, never design.
No glow, neon, glitch or particles. No big or repeated bounce; a small settle is fine. No score, streak or lifetime counters; a number from the text may count up or down.

## Text rules
- Smallest moving piece = a whole word, marks included. Never letters (Arabic joining).
- Book text exact: never add, drop or repeat a word. Each word drawn once, in source order (guard: shared/preserved.test.ts).
- Ayat in Hafs through AyahFlow in the app; on a canvas, the Hafs font with the same words (the oneQuranText `DRAWN` list). Names vowelled from Siyar.
- The Prophet ﷺ always comes first in any list of speakers or names.
- No people drawn. Every drawn element comes from a word in the text, with a reference.

## Two video makers
1. In-app recorder (Expo Go, offline): WebView canvas + MediaRecorder, progress bar in VideoSheet. For hadith, quiz and share videos.
2. Mac `video/` tool: web export + Playwright frame-by-frame + ffmpeg. For heavy scenes and the owner's voice.
No Remotion, no HyperFrames, no skill packs.

## Canvas vs capture
Draw every piece on the canvas (words, bubbles, names, cards), so each can move on its own. Draw from the app's own data, fonts and palette tokens so the video matches the app. Never film a captured picture of an app card.

## Shared motion tools
Written once, tested, reused. Each video type has its own values table (duration, easing, overshoot):
- cover → shrinks to a top bar
- shared element: same id in two frames slides from old place/size to new (Magic Move)
- bubble pops first, its words start ~0.2s later
- speaker bar shows only who speaks on this page; leaving names exit, new ones enter
- speed picker 0.5×–2×
New move (arc, page turn): build once, owner sees it, then add one line here.
- ordering: one item at a time; it lifts, the others slide to open a dashed place (the app's lifted-row border), it flies in and snaps with a small settle (owner, 2026-12-21)
- pace stretches only reading waits; the answer's wait grows with its words; the logo ending is short and the same at every pace (owner, 2026-12-21)

## Social frame (9:16)
Safe band: right ≥72, top ≥86, nothing below 560 (of 405×720). Logo only on the closing frame. No recitation until the owner records it; the scene's own sounds are fine.

## App UI timing
Show 260ms ease-out, hide 200ms ease-in, stagger ~80ms, exits faster than entrances. Nothing auto-plays, except a hadith told by its speakers on Home, while its card is in view (owner, 2026-12-25). Reduce Motion: show the final state at once.

## Scenes
- One design, two tempos: reader-paced in the app, fixed clock in the video.
- Elements settle and gather, never scatter.
- Agree the mechanism (how it moves and why) first, then one careful prototype. If tries stop getting closer, stop and say so.

## Verify
Render, make a still sheet of frames, check at phone width: first frame readable, no answer shown early, source line present, text uncut, contrast ≥4.5:1, no text under the smallest size (carry over to the next page instead). Say what couldn't be checked on a device.

## Examples
Don't browse galleries. Open one named example only to build a new move: motion-prompt (Canvas, MIT, keep credit), claude-video-2 style files. Ideas only: scenes.design, promptmotion.org.


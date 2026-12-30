---
name: namaq-scenes
description: How a Namaq scene or story picture is planned, sketched, approved and painted, and how its sounds are chosen. Use before drawing or redrawing any picture of a scene, a story, a cover or a heading, or adding sound to one. Not for app layout, cards or buttons, and for movement use namaq-motion.
---

# Namaq scenes

**Nothing is painted before the owner approves a sketch of it.** A plan costs little and a repainted page costs a lot, so mistakes are caught in the plan.

**The text is the hero.** Start from the word or idea the page explains, not from a mood. On an ayah page the drawing stays quiet and explains one word.

## Steps
1. **Plan in words.** He picks the story. Read the sharh of the words first. One line per page: the words it holds, the hard words with their meanings and the book they come from, what is drawn and which words that comes from, where we stand, and any sound. List apart anything imagined (a colour, the number of palms). Send it with one or two styles to choose from, and sketch once he agrees.
2. **Sketch every page in three grey tones:** near, middle, far. No colour, no texture. Each shows the composition, the objects, where the light comes from, and room for the text and its meanings. Add a note only where a colour tells part of the story. Put all pages on one sheet, in every shape the picture will be cut to (page, tall card, round).
3. **Second thread.** Ask the coordinator for one that did not work on the plan. It reads the plan and sketches beside the source text, without your reasons, and answers the questions below. Fix what it finds.
4. **The owner approves** the sheet: save it in /mnt/project-files/scene-styles/<story>/ and send it with one card in your own thread. He may change single pages. Only his own yes counts.
5. **One page painted fully,** to settle the style. He sees it before the rest.
6. **The rest is painted.** The second thread compares the finished pictures with the text and the approved sketches.
7. **He reviews the stills** (not a video) before the merge. Send with them which pages need movement and why, only where the text names something that moves. He decides on movement now, later or never.

One new story at a time. The same thread plans and paints; no separate director.

**A single picture** (a cover, a heading): the idea in words, one sketch, the second thread's look, his yes, then paint.

A small fix he asks for himself needs no sketch: change only that spot and show him before and after. If the painting has to leave the approved sketch, show a new sketch first.

## What the second thread asks
**Text**
- Does every object come from the words? Does anything contradict them (time, place, order, who is there)?
- Is every word of the source there, once and in order? Two exceptions: the repeated sentence that opens a later part of a video, and a gap he agreed to, shown «…».
- Are the hard words explained, and does the drawing fit the meaning?

**Composition**
- Does one thing lead, and is it what this page's words are about? On an ayah page the text leads.
- Can near, middle and far be told apart at phone size?
- Do we change where we stand (from below, from behind something, from far off), or do many pages look straight ahead from the middle distance?
- Does the light come from one place that makes sense?
- Does the text have a quiet area, so nothing important sits under it?
- Does any page only mirror another? Does the same place, or the moon, stay the same from page to page? One picture may stay over several pages while place and moment stay the same.
- Could a shape be read as something else? Look at it small. Two level round shapes with a peak between them read as a face, a tiny flared cloak as a bird.
- Is it calm and in real scale? Mountains are rugged ridges, never clean triangles.
- Does it hold up beside the pictures already in the app?

**Does it look playful?** Signs: one small round object alone in the middle, many bright colours with no single light, a craft noticed before the story. Fix it with a real place or thing, drawn large, in one light. On an ayah page, keep it quiet instead of large.

## What we never draw
- In any picture, hadith too: الجنة, النار, the Last Day, or anything else of the unseen.
- The Prophet ﷺ in any form. No shadow or part of a body on a page that mentions him, or on a page of killing.
- Faces and features.
- People and animals, until the owner has his fatwa. Shadows and silhouettes of people only where he has said yes for that story; no new one of a Companion. Hands and feet: black, without detail, the garment running out of the frame or into the dark, each with his own yes. Where namaq-motion says "no people drawn", this line decides.
- With ayat also: anything with a soul, miracles, the punishment of past peoples. A drawing explains a word, never a whole ayah.
- Quran scenes and prophet stories: read drawings-with-ayat-fatwas in project memory before planning any new or changed picture. They may be on hold.
- Anything that could pass for a photo or a 3D render. Texture is welcome when the scene gives a reason for it: carved stone for Salih, no sand for a sea.

## Style and method
- The style is chosen per story and named by how the picture is drawn (line, flat shape, brush), not by its colours. Not chalk, one single line, Chinese ink or shadow puppets.
- Code or a generated picture, chosen per page. Still page: a generated picture may be the base, with rain, dust or light added by code. Something moves, or the hadith fixes its place: by code. The owner runs the prompts, and the approved sketch goes with the prompt.
- Paint sky, ground and objects as separate layers, so movement can be added later.
- A shadow must read at once as a shadow, stretched over the ground or wall, not as a standing figure, and its light must make sense. In code, let the lamp and the body cast it.
- No perfect shapes: vary edges and line width, or it looks like vector art.
- Nothing already in the app is deleted or replaced without his yes.

## Sound
- Each sound comes from the text or the place: one quiet background per place, and one or two effects in a part. Many pages have none.
- The reader's voice leads. The background sits at least 20 dB under it. An effect starts in a pause and fades out before the next word.
- Just before the strongest moment, everything stops, the background too. Use a pause the reader already made; never stretch or cut the reading.
- No music, no human screams, no blow or weapon on a page of killing, no sound standing for the Prophet ﷺ. Nothing over Quran recitation, an ayah inside a hadith included.
- An app scene has no voice: the same rules hold, without the ones about the reader.
- Recorded sounds only with a CC0 licence (Freesound shows it on each sound's page). Keep the link and licence beside the film's source, and in shared/sources.ts when the sound ships in the app.
- The whole mix: about -16 LUFS, true peak at or under -1.5 dB. We can't hear the result, so the owner listens once with headphones and once on the phone's speaker, and decides.
- His own recording is never committed (the repo is public), and the reader is named on the video.

## Read next
How to paint: video/stories/README.md. Safe area for text and movement: namaq-motion. In project memory: story-versions, video-parts, video-covers, video-sound.

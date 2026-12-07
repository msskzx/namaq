---
title: "A held madd is not a pause"
summary: "Following a recitation word by word, a pause taken from the speech model's output fired in the middle of long madds, so words were judged before the reciter finished them. The pause now comes from the sound level of the microphone."
disclosure: "open"
sourceProject: "namaq"
kind: "challenge"
problem: "Voice recite mode decides a word only when the reciter has moved on to the next word or has paused, so the last word heard is never judged half said. The first pause rule measured the time since the model last wrote a symbol. On al-Afasy's Fatiha the six-count madd of «ٱلضَّآلِّينَ» and the long madd of «ٱلدِّينِ» held for over a second with no new symbol (CTC writes blanks while a sound is held), so the follower judged both words before their last letters and marked them wrong. Professional recitations of correct ayat came out with mistakes."
approach: "shared/quran/voice/follower.ts measures the microphone level in 20 ms steps and counts a pause only after a second below a tenth of the recent loudest level (and below a floor). The model's output decides what was said; the sound level decides when the reciter stopped."
outcome: "solved"
conditions: "Hisnlabs/tajweed-v2 int8, greedy CTC decoding, 0.5 s audio pieces; everyayah recordings of al-Afasy, al-Husary and al-Minshawi."
evidence: "shared/quran/voice/follower.test.ts (no word given away while sound continues; forgotten after the agreed silence); the streaming run in the PR (12 of 12 runs right)."
implication: "With a CTC model, a gap in the output is not silence: a held letter writes nothing. Time pauses from the audio, not from the transcript."
date: "2026-12-07"
topics: ["mobile","text-matching"]
---

The word-level rules (what counts as said, skipped or wrong) live in `shared/quran/voice/follow.ts` and are tested on real model output in `follow.test.ts`.

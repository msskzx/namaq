# Following a recitation by voice

Owner, 2026-12-31, after trying it on his iPhone: it marked words he said correctly, took the basmala for the first
ayah, and did not notice when he repeated a part. Issue #2222.

The model writes down the letters it hears. It does not know the Quran. `shared/quran/voice/align.ts` finds the
cheapest way to read those letters as the words of the page.

- **A close letter.** When the model hears another letter than the written one, the cost depends on how much more
  likely it found that letter (`CERTAIN`, a difference in log probability). Below that, the word still passes.
- **Going back.** The reading may return to the start of any of the last 40 words, or of the next word, for the price
  of `GO_BACK`. Words said again are not marked. A word marked before and now said right loses its mark.
- **The last two words are heard again** together with what follows, because the model mishears a word that is cut off
  from the one before it.
- **Beginning.** Until the first word is decided, the same letters are also read as the isti'adha, the basmala, or
  both. While one of them fits about as well, no word is judged.

## What the reader sees

Owner, 2026-12-31: forgetting a word is not the same as saying it wrong.

- **Said wrong.** The word is written in `misread`, with no band. It turns back to ink when it is said right, and all of
  them are cleared when the next recitation starts or the page is left. Nothing is saved.
- **Forgotten or left out.** The word is saved in «ما نسيته» at once, but its band shows only when the recitation stops.
- **Old marks** are not drawn while the recitation runs. A word said right loses its mark.

## Finding the place

Owner, 2026-12-31: a person can press start without choosing a place, and the mushaf goes to what they recite.
`shared/quran/voice/place.ts` compares the first letters heard with the whole Quran.

- **When it searches.** Only at the start, and only when the recitation begins with the first ayah of the page. An ayah
  chosen lower on the page, «تابع» and the review of forgotten words never search.
- **When it goes.** The letters must fit one place, with at most 30% of them misheard, and fit it by two letters
  better than any other place. An ayah that occurs twice goes nowhere until more is recited.
- **When it stops searching.** After three right words on the open page, 45 letters, or 5 seconds of silence. From then
  on a slip into a similar ayah is a mistake, not a new place.
- **Before the ayah.** The isti'adha is taken off first, then the basmala. Looking for both at once took the first words
  of an ayah for a misheard basmala.
- **After each word** `recitation.ts` moves the page's position, and the follower goes on without starting again. Starting
  again would end the search at the first word it shows.
- **While it searches** no word is marked wrong. The words said before the mushaf turned are shown and judged after it.

Measured on 2026-12-31. On the text, 500 random ayat with 5%, 12% and 20% of the letters misheard: 499, 497 and 493
found, and one wrong place in all three runs. Half of them needed 11 to 15 letters. With the app's model on 403 ordinary
recordings: 220 found, 133 too short to tell, and 50 went to another place than the recording's label. In 49 of
those 50 the label was wrong.

## Other models

Owner, 2026-12-31, asked for a better model. Two were tried on the same recordings. In 120 of them 0.7 seconds of sound
was replaced with sound from another ayah, to see if a model writes what it expects instead of what it hears.

| | Size | Vowels | Text unchanged after the replacement |
|---|---|---|---|
| `Hisnlabs/tajweed-v2` (ours) | 23 MB | yes | 0 of 120 |
| `Abdou/quran-asr-small` | 36 MB | no | 20 of 120 |
| `mohammed/fastconformer-quran-onnx` | 79 MB | yes | 29 of 120 |

`quran-asr-small` hears correct words better than ours. It could confirm a wrong letter before the app marks it.

## Measured

On 2026-12-31 with the app's model, live in 0.3-second pieces, on 229 recordings of ordinary reciters with no mistake
noted (`sobolev210/quran-recitation-errors` and `RetaSy/quranic_audio_dataset`), 1,005 words. In each recording one
word of the expected text was then swapped for another word of the Quran, to see if the swap is caught.

| | Build 5 | Now |
|---|---|---|
| Correct words marked | 7.5% | 4.1% |
| Recordings with every word right | 163 | 191 |
| Swapped words caught | 159 of 229 | 160 of 229 |

Some recordings start late or stop early, so part of what is left are words nobody said. al-Husary's recordings of
surahs 112 to 114, with an ayah, two ayat or a whole surah repeated: build 5 marked 4, 5 and 7 words, now none.

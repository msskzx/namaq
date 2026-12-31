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

- **Said wrong.** The word is written in `miss`, with no band. It turns back to ink when it is said right, and all of
  them are cleared when the next recitation starts or the page is left. Nothing is saved.
- **Forgotten or left out.** Nothing shows while the recitation runs. When it stops, the words are saved in «ما نسيته»
  and get their band.
- **Old marks** are not drawn while the recitation runs. A word said right loses its mark.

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

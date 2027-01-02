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
- **The basmala between two surahs.** Leaving it out costs almost nothing (`SKIP_SPARE`). Before, the follower waited 6
  to 7 seconds for it and marked the first words of the surah.
- **A word is shown when all its letters were heard**, without waiting for the next word. If what follows shows that it
  was another word, it turns red then. The last word of the page waits for the next sound or for 0.3 seconds of silence.
- **Reciting again.** After the last word of the page the app goes on listening, and searches only among the ayat of
  that page. When the page turned by itself, it searches that page and the one before, and no silence counts as
  forgetting until something is said. The red words of the first round are cleared when the second begins.
- **Turning the page** keeps the sound heard after the last word, because it is often the start of the next page.
- **Reciting something else.** When 12 letters in a row fit nothing on the page (`STRAY_SOUNDS`), the next word turns red
  and the follower waits there. It marks no more words until two are said right (`BACK_RIGHT`). The isti'adha and the
  basmala before the next words do not count. Owner, 2026-12-31: before, he recited another surah's ayat in the middle of
  a page and nothing moved.
- **Leaving out ayat.** Skipping words costs more with every letter, so a long skip was never worth it, and the page stood
  still. A leap to a later word has one price (`LEAP`), and the nearest of two equal places wins (`LEAP_ON`). After 12
  letters with no word said right the follower looks 80 words ahead, not 25 (`LOOK_FAR`). In 25 simulated pages with one
  ayah left out, 517 of the 1,158 words after it were never shown. Now all of them are.
- **An ayah the model did not hear.** Owner, 2027-01-01: he went on with the next ayah and the app did not follow. A leap to
  the first word of an ayah costs less than one into its middle (`LEAP_TO_AYAH`). On 25 simulated pages with one ayah not
  heard at all, the next ayah showed after 2.5 seconds instead of 4, and after 4.5 instead of 7 at worst. Misheard letters,
  swapped words, a foreign ayah and repeated ayat left the same words marked as before.
- **Going back to what he left out.** The follower remembers the last 40 words (`LOOK_BACK`). When one of the last 120
  was left out, it remembers everything from that word on, so that he can go back and say it.
- **«ن» before «م».** An unvoiced «ن» at the end of a word is not expected when the next word begins with «م». In
  «حَبۡلٞ مِّن مَّسَدِۭ» only one «م» is heard, and «مِّن» was marked as left out.

## What the reader sees

Owner, 2026-12-31: forgetting a word is not the same as saying it wrong.

- **Said wrong.** The word is written in `misread`, with no band. It turns back to ink when it is said right, and all of
  them are cleared when the next recitation starts or the page is left. Nothing is saved.
- **Left out.** The same red letters, and nothing is saved, because the app can't be sure. Owner, 2026-12-31: a skipped
  ayah was saved as forgotten and looked as if it had been recited.
- **Forgotten**, after 5 seconds of silence. The word is saved in «ما نسيته» at once, but its band shows only when the
  recitation stops.
- **Old marks** are not drawn while the recitation runs. A word said right loses its mark.

## One ayah on a card

The card «هل تذكرها؟» asks for one ayah (`only` in `recitation.ts`). It searches nowhere else, and it ends with the last word
of that ayah, also when he goes on to the next one.

- **Before the first hidden word** he may say the ayah before it, or the words of this ayah that already show. They are read
  as a beginning, like the isti'adha. Without this, one word was marked in 6 of 117 simulated recitations. With it, in none
  of 117. Only the last 25 words of the ayah before are read this way (`RUN_UP_WORDS`), because every word more slows each step.
- **Nothing is saved while he recites.** Words said wrong, left out or forgotten only keep the card from marking
  «تذكّرتها» by itself.

## Finding the place

Owner, 2026-12-31: a person can press start without choosing a place, and the mushaf goes to what they recite.
`shared/quran/voice/place.ts` compares what was heard with the starts of the 6,236 ayat. Reciting begins at the start of
an ayah, so no other word is a candidate.

- **When it searches.** At the start of a session, and again after the isti'adha, the basmala or the name of a surah. It makes
  no difference whether he starts from the page or from an ayah he chose. Owner, 2027-01-01: a chosen ayah never searched, and
  to revise another surah he had to leave the recitation and enter it again.
- **Only after a sign.** Owner, 2027-01-02: he stopped after «تَنزِيلٞ مِّن رَّبِّ ٱلۡعَٰلَمِينَ» in al-Waqi'ah to remember, went on with the
  ayah that follows the same words in al-Haqqah, and the mushaf left the page. Silence alone is no sign, because whoever
  forgot is silent too. Without a sign the page stays and the slip is red.
- **The sign.** It comes first after a second with no letter heard (`RESTART_SECONDS`), and a pause after it does no harm,
  however long. What follows it is compared with the words already said and the next 80. If it fits them, he goes on as
  before. If it does not, and at least 8 letters fit an ayah elsewhere, the mushaf goes there. Three right words or 90 letters end this. When
  the page turned by itself, the words of the page before count as said too.
- **The name of a surah.** `surahCue.ts` has the letters of «سورة» and each name. The model only learned the Quran, so letters that
  sound alike count as the same (`SOUNDS_ALIKE`), and a third may be misheard. The start of an ayah can sound like a name, as
  in 53:8, so the search also runs without taking the name off, and the better fit wins.
- **Silence before the move.** He had finished and not forgotten, so the words marked as forgotten get back what they had
  before. Three right words after the silence mean that he went on, and then the marks stay (`afterWord` in `tally.ts`).
- **When it goes.** As soon as one ayah fits, by two letters better than any other, with at most 30% of the letters
  misheard. Under 8 letters all of them must match. There is no fixed number of letters to wait for: «عٓسٓقٓ» needs 5,
  and «الٓمٓ», which opens six surahs, needs the next word. An ayah that occurs twice goes nowhere until more is recited.
- **When the search at the start ends.** After three right words on the open page, 45 letters, or 5 seconds of silence. From then
  on a slip into a similar ayah is a mistake, not a new place.
- **Before the ayah.** The isti'adha is taken off first, then the basmala. Looking for both at once took the first words
  of an ayah for a misheard basmala.
- **After each word** `recitation.ts` moves the page's position, and the follower goes on without starting again. Starting
  again would end the search at the first word it shows.
- **While it searches** no word is marked wrong. The words said before the mushaf turned are shown and judged after it.

Measured on 2027-01-02 with simulated letters, 8% of them misheard. Without a sign, 38 recitations that went on with a random
ayah after 3 seconds, and 34 after an ayah that ends with «صِرَٰط مُّسۡتَقِيم», never moved the page. With the isti'adha 48 of 48
went to the right ayah, with the basmala 44, with the name of the surah 44, and with the name and the basmala 47. The others
stayed, and one went an ayah too far. A synthetic voice said the 114 names to the app's model, and 109 were taken for a name.
None of 2,079 ayat was.

Measured on 2026-12-31 on the text of 150 random ayat with 0%, 5%, 12% and 20% of the letters misheard: 147, 150, 150
and 140 found, and no wrong place. Half of them needed 8 to 10 letters. Comparing with every word of the Quran needed 10
to 13, and took three times as long.

## The waves

The room is never silent, so a fixed level made the waves move while nobody spoke. `loudness.ts` takes the quietest sound
it heard as the room and draws only what is 8 dB above it. In a room that gets louder the level rises by 1 dB a second.

## The microphone

It is on only while he sees the mushaf. Locking the phone, opening another app, or going to another tab or page turns it
off, and he starts it again himself. Owner, 2027-01-01: it stayed on after he locked the phone. The app may play audio in
the background, so an open stream keeps it running there, and `expo-audio` stops players and recorders but not a stream.

## Other models

Owner, 2026-12-31, asked for a better model. Two were tried on the same recordings. In 120 of them 0.7 seconds of sound
was replaced with sound from another ayah, to see if a model writes what it expects instead of what it hears.

| | Size | Vowels | Text unchanged after the replacement |
|---|---|---|---|
| `Hisnlabs/tajweed-v2` (ours) | 23 MB | yes | 0 of 120 |
| `Abdou/quran-asr-small` | 36 MB | no | 20 of 120 |
| `mohammed/fastconformer-quran-onnx` | 79 MB | yes | 29 of 120 |

`quran-asr-small` hears correct words better than ours, so it checks them.

## The second model

Owner, 2026-12-31: a quick check shows the words at once, and a thorough one corrects what the first misheard.

- **When it listens.** Only when a word is about to be marked as wrong or left out. It hears the same sound again, and
  `confirm.ts` looks for the word in what it wrote, beside at least one of its neighbours. A word of one or two letters needs
  both. If it is there, the word passes.
- **What it does not judge.** Vowels, because it writes none, and words forgotten in silence. It never marks a word that
  the first model accepted.
- **Without it.** It downloads in the background after the first model opens. Until then, or if the download fails, the
  first model decides alone. A failed download is tried again when the next recitation starts.
- **Why not the same model twice.** Hearing each whole recording again with the first model corrected 1 of its 43 marks
  and marked 12 words that it had right.

On the 229 recordings below it listened in 182 of 11,382 steps. Marked words went from 43 to 34, and swapped words caught
from 161 to 160. In the 34 recordings of short surahs by ordinary people the marks went from 6 to 0.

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

### How long a word waits

The time from the end of a word in the recording until the app shows it, in 0.1-second pieces, on surahs 112 to 114:

| Recording | Half within, before | Half within, now | 9 in 10 within, before | 9 in 10 within, now |
|---|---|---|---|---|
| al-Husary at 1.6 times his speed | 0.63 s | 0.14 s | 2.17 s | 0.37 s |
| al-Husary at 2.2 times his speed | 0.58 s | 0.21 s | 1.83 s | 0.60 s |
| ash-Shuraym | 0.61 s | 0.18 s | 1.43 s | 0.65 s |
| ash-Shatri | 0.69 s | 0.16 s | 1.27 s | 0.43 s |

The phone adds the time the model takes. On the 229 recordings above, 43 words are marked instead of 41, and 161 swapped
words are caught instead of 160. Turning the sound into the model's input takes about a quarter of the time it took,
with the same numbers.

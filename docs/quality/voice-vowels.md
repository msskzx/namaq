# Vowels in voice recitation

Owner, 2026-12-31: a wrong vowel counts as a mistake («بالفتح بدل الضم»), not only a wrong letter.

A word whose letters are right is still marked wrong when the model hears another short vowel after one of its
letters, and rates that vowel far above the written one (`VOWEL_CERTAINTY`, a difference in log probability).

- A vowel the model doesn't hear is not a mistake. The last vowel of a word is dropped when the reciter stops there.
- A vowel after a letter the model misheard is not judged.
- «ضعف» passes with a fatha or a damma, because Hafs reads both in 30:54.

## Why 4

Measured on 2026-12-31 with the app's model on 295 recordings of ordinary reciters with no mistake noted
(`sobolev210/quran-recitation-errors`, Hafs, short surahs), 1,220 words. Every vowel heard as written was also
compared with the two it is not, to see how often a wrong one would be caught.

| Difference | Words wrongly marked | Wrong vowels caught |
|---|---|---|
| 2 | 1.5% | 94.0% |
| 4 | 1.2% | 93.6% |
| 6 | 0.7% | 92.7% |

Followed live in half-second pieces, as the app does, the check added 11 wrong marks in 1,245 words. It caught 221 of
282 vowels changed in the expected text. Of the 61 it passed, 17 were the last vowel of an ayah, which a reciter drops.

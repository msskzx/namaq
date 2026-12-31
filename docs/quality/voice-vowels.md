# Vowels in voice recitation

Owner, 2026-12-31: a wrong vowel counts as a mistake («بالفتح بدل الضم»), not only a wrong letter.

A word whose letters are right is still marked wrong when the model hears another short vowel after one of its
letters, and rates that vowel far above the written one (`VOWEL_CERTAINTY`, a difference in log probability).

- A vowel the model doesn't hear is not a mistake. The last vowel of a word is dropped when the reciter stops there.
- A vowel after a letter the model misheard is not judged.
- «ضعف» passes with a fatha or a damma, because Hafs reads both in 30:54. The same word in 8:66 passes with both too, since only the words are known here.
- A vowel is not judged where equal letters meet with different vowels, as in «غَفُورٞ رَّحِيمٞ».

- **The last vowel is often heard late.** The model writes it only when the next word is under way, and by then the word
  is accepted. While a word is still among those heard again, a wrong vowel turns it red if two listenings in a row hear
  it, by more than `SECOND_THOUGHT`. Both must hear the same saying (`SAME_SAYING_SECONDS`). Without that, going back to
  the top of a page turned words red that he had said right.
- **A word marked for its vowel stays red** when a later listening only misses the vowel. It clears when the word is said
  again, or when the vowel is heard as written.

## Heard late

Owner, 2026-12-31: «رَبُّ» and «الرَّحْمَٰنُ» with a damma in 78:37 were not marked. (Both are correct in the readings of
Nafi', Ibn Kathir and Abu Amr. Hafs has a kasra.) In 120 recordings of ordinary reciters the last vowel of one word in the
middle of the ayah was changed in the expected text:

| | Before | Now |
|---|---|---|
| Marked, of the 100 whose vowel the model heard | 85 | 98 |
| Marked, of all 120 | 87 | 102 |

In the other 20 the model wrote no vowel for that word, or another word than the expected one.

## Why 4

Measured on 2026-12-31 with the app's model on 295 recordings of ordinary reciters with no mistake noted
(`sobolev210/quran-recitation-errors`, Hafs, short surahs), 1,220 words. Every vowel heard as written was also
compared with the two it is not, to see how often a wrong one would be caught.

| Difference | Words wrongly marked | Wrong vowels caught |
|---|---|---|
| 2 | 1.5% | 94.0% |
| 4 | 1.2% | 93.5% |
| 6 | 0.7% | 92.7% |

Followed live in half-second pieces, as the app does, the check added 10 wrong marks in 1,245 words. It caught 221 of
283 vowels changed in the expected text. Of the 62 it passed, 17 were the last vowel of an ayah, which a reciter drops.

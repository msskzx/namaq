# Battle places for the data pass

Data plan step 5 dropped the free «الموقع» text from the battle files (owner, 2026-12-12). A battle's place is now its
place record, tied by a cited sentence (`place: { value, claims }`, docs/data-pipelines.md).

## Sourced place text with no place record (owner card, 2026-12-19: hidden until they have one)

Each needs a place record in `data/entities/places` (the book's words, GeoNames pin) and the claim moved onto the
battle's `place`.

| Battle | Old text | Claim |
| --- | --- | --- |
| `ghazwah-bahran` | بحران، معدن بالحجاز من ناحية الفرع | `sira/bahran` |
| `ghazwah-dhi-amar` | نجد | `sira/dhi-amar` |
| `sariyyah-abi-salamah-qatan` | قَطَن | `abu-salamah/sariyyah-qatan` |

## Ties with no sentence yet (owner card, 2026-12-19: shown and listed)

The 20 battle→place ties marked `legacy-unreviewed` and the 18 battles with no place are listed in
`data/unsourced-values.json` (families «catalog battle values», path `place`, and «battle with no place»). Each tie needs
the sentence from a named book that says the battle was fought there.

## Ties whose quote needs a closer look (second review on #1673)

The five sourced ties reuse the old location claims. Their refs are the same as before, but now that they are ties:

- Qaynuqa and Hamra al-Asad lead with the year heading «[ثم دخلت سنة ثلاث من الهجرة:]»; the sentence that ties them
  comes later («وأمر بهم أن يجلوا من المدينة»; «حتى انتهى إلى حمراء الأسد»). The tie should quote that sentence.
- Khaybar's quote «وخيبر: بليدة على ثمانية برد من المدينة» says where Khaybar is (the place record's job), not that the
  battle was there.
- Hamra al-Asad's pin cites GeoNames 109223, the same record as al-Madinah.

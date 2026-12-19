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

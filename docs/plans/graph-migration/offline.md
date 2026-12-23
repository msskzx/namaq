# Stage 5 offline rehearsal

The graph can reproduce the dashboard on disk. The phone still needs its current pipeline. [Review](review.md) lists the reader decisions that affect the switch.

## Repeat the check

Use the repo’s Node version, installed dependencies and pinned book downloads in `.cache/inputs`. Run `bash scripts/graph/evaluation/cleanReader.sh` from the repository root. It prints both temporary directories. Each holds its own research build and a Preview under `.cache/graph/evaluation/offline-*`. The last comparison runs from the original tree, where it needs the matching coverage dashboard and current phone results.

The [script](../../../scripts/graph/evaluation/cleanReader.sh) copies source code, original books, authored labels, selections, readings and decisions. It leaves out the old catalog, battle records, phone books, generated people, pairs, feed lists, quiz pools, the build manifest and previous graph results. It compares both SQLite files byte for byte. This check stays outside routine phone CI.

[Preview](../../../scripts/graph/assembly/readerSelection.ts) creates temporary decisions for current revisions. The [offline check](../../../scripts/graph/evaluation/offline.ts) also runs Prod with empty review and publication lists. It requires empty reader results in that case. No rehearsal decision persists. The existing SQLite writer handles the graph. The extra rehearsal table holds ordered selections for this test only. The owner chose one read-only SQLite content database for the phone. Keep JSON available for research comparisons.

## Results

The isolated builds produced byte-identical base and optional databases. Both matched the dashboard revision `4c9fffda2c8daeea06811c5bf22753a7c68e5fd94be10eb1b5aac6254d9b3348`.

| Check | Result |
| --- | --- |
| Entities and relations | All 33,216 entity IDs and 7,164 relation IDs. Both directions resolve for each edge. All 88 qualifiers and seven moments survive the round trip. |
| Main links | 2,599 rows resolve to existing edges. The dashboard records five corrections among the 2,604 rows. No new relations were supplied. |
| Profiles | 341 entries. The [comparison](../../../scripts/graph/evaluation/biographies.ts) checked 1,989 properties and 1,120 ties. Two source IDs differ. |
| Virtues | All 507 phone selections. The editor excluded 19 from praise and 48 need selected Sahih support. |
| Stories | All 194 feed entries, 108 dated placements and 955 ordered search results match. |
| Questions built from the graph | All 326 Sira questions, 140 virtue questions, 6,236 recitation openings and 2,950 existing Sahih chapter rows. Bukhari 5097 adds one row. See [changed answers and choices](review.md). |
| Specialist pools | The comparison covers 926 lineage IDs, 96 kunyas, 32 titles, 41 chains, ten dictionary pools, 92 prophet story entries 2,253 meaning entries, 5,762 surah prompts with their alternatives and 565 comparison entries with their citations. Two disputed parent identities affect the alternatives. |

The [verse comparison builder](../../../scripts/graph/assembly/comparisonPools.ts) starts with the selected verses and pinned morphology. It rebuilds shared phrases, book groups, comparison pairs, cards and story parts in memory. The isolated inputs exclude the four generated pair files in `src/lib/quran/compare`. They retain the owner’s branch and comparison decisions. The [reader comparison](../../../scripts/graph/evaluation/offlineComparison.ts) checks the complete pool records in order after reopening the database.

The [directory check](../../../scripts/graph/evaluation/checkDirectory.ts) compared 389 name readings, their cited pages, 29 speaker labels and disputed or anonymous status. The reader keeps source spellings separate from standalone names. All 162 family questions retain their relationship steps and lineage meeting positions. All 33 meeting groups resolve to people. Of 840 timeline entries, 838 retain their links. Two corrected story roles remove the only shared event behind one of 4,980 timeline comparisons. The review list names the pair. These checks use the current family and timeline lists as the baseline. They do not generate replacement feed lists.

The [story check](../../../scripts/graph/assembly/stories.test.ts) compares the isnad of each of 375 reports, all 1,141 passage texts and participant lists, and all 776 turns with their speaker, lead and spoken words. It checks the joined turns against the source passage before splitting off the lead.

## Cost on the development machine

The latest rehearsal uses about 192 MiB for the base file and 14 MiB for Maqayis. The timing samples below predate the extra quiz indexes. Measure the final phone package on device before cutover.

| Operation | Elapsed | Peak resident memory | Output |
| --- | --- | --- | --- |
| Main `2dbc8949a`, phone DB from existing results | 5.54 s | 420 MiB | 36.67 MiB |
| Research from pinned inputs, two runs | 65.27 and 66.18 s | 4.32 GiB | about 488 MiB per run across formats |
| Select Preview, write and read back, two runs | 37.46 and 40.15 s | 3.76 GiB | 181.79 MiB including rehearsal indexes, plus 14.34 MiB for Maqayis |

A local Node probe timed opening, finding «بدر» and reading the first Sira question. Main took 1.54, 6.58 and 33.31 ms. Preview took 0.29–0.36, 8.04–8.29 and 0.07–0.09 ms. Main builds questions dynamically and has separate assets. Preview reads a precomputed row and carries research evidence. These samples cannot predict startup or installed size on a phone. Measure the actual release package and agree limits before adding a CI job.

## Publication boundary

Keep raw witnesses, editorial notes and the test table out of the release package. Confirm author text, page references, attributions and permissions for each shipped passage. Use Preview during development. The owner decides which reviews count at go-live. Require both review and publication for Prod. Run the comparison again with that policy, report every lost answer, and verify withdrawals across every affected reader before removing any phone dependencies.

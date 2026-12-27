import { gunzipSync, gzipSync } from 'node:zlib';
import { FIRST_PAGE, FOOTNOTES, LAST_PAGE } from '../quran/sadiClean';
import { parseSurahTopics } from '../quran/surahTopicsParse';

// see docs/data-pipelines.md

interface SurahsDump { data: { information: { topics?: { value?: string | null } } }[] }
interface BookDump { ayahs: { content: { text: string; page: number | null }[] }[] }

function onlyCitedTopics(dump: SurahsDump) {
  for (const row of dump.data) {
    const { topics } = row.information;
    row.information = { topics: { ...topics, value: topics?.value && parseSurahTopics(topics.value) ? topics.value : null } };
  }
}

function withoutFootnotes(dump: BookDump) {
  for (const { content } of dump.ayahs) for (const piece of content) piece.text = piece.text.replace(FOOTNOTES, '');
}

function onlySadiPages(dump: BookDump) {
  withoutFootnotes(dump);
  for (const row of dump.ayahs) row.content = row.content.filter(({ page }) => page !== null && page >= FIRST_PAGE && page <= LAST_PAGE);
}

const cutting = <T>(edit: (dump: T) => void) => (bytes: Buffer): Buffer => {
  const dump = JSON.parse(gunzipSync(bytes).toString('utf8')) as T;
  edit(dump);
  return gzipSync(JSON.stringify(dump), { level: 9 });
};

export const CUTS: Record<string, { removed: string; cut: (bytes: Buffer) => Buffer }> = {
  'quranpedia-surahs': {
    removed: 'every section but the topics, and the topics notes that do not cite the Sharjah tafsir',
    cut: cutting(onlyCitedTopics),
  },
  'quranpedia-tafsir-book-3': {
    removed: "the editor's footnotes, and every piece outside the printed pages 39 to 937, the modern introductions among them",
    cut: cutting(onlySadiPages),
  },
  'quranpedia-tafsir-book-346': { removed: 'the notes printed under the text', cut: cutting(withoutFootnotes) },
};

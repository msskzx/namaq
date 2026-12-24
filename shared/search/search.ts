import { printedWords } from '../quran/normalize';
import { AYAH_COLUMNS, AYAH_SCHEMA, ayahValues, searchAyat, type AyahRow } from './ayat';
import { areaTables, groupsOf, insertRows, quoted, type HitRow, type SearchDb, type SearchGroup, type SearchItem, type SearchRequest, type SearchWriter } from './tables';
import { askedWords, typedWays, wordForms, type AskedWord } from './words';

export type { SearchDb, SearchGroup, SearchHit, SearchRequest, SearchWriter } from './tables';

// see docs/adr/0041-one-search-finds-whole-words.md
const TEXT_AREAS = {
  hadith: { text: { word: 3, form: 1 } },
  entry: { title: { word: 10, form: 5 }, text: { word: 3, form: 1 } },
} satisfies Record<string, Record<string, { word: number; form: number }>>;

type TextArea = keyof typeof TEXT_AREAS;
export type SearchArea = TextArea | 'ayah';

export type SearchRow = {
  hadith: SearchItem & { text: string };
  entry: SearchItem & { title: string; text?: string };
  ayah: AyahRow;
};

const isAyah = (area: SearchArea): area is 'ayah' => area === 'ayah';
const fieldsOf = (area: TextArea) => Object.keys(TEXT_AREAS[area]);
const formsColumn = (field: string) => `${field}_forms`;
const columnsOf = (area: TextArea) => fieldsOf(area).flatMap(field => [field, formsColumn(field)]);
const weightsOf = (area: TextArea) => Object.values(TEXT_AREAS[area]).flatMap(({ word, form }) => [word, form]);

export const searchSchema = (area: SearchArea) => (isAyah(area) ? AYAH_SCHEMA : areaTables(area, columnsOf(area)));

function textValues(area: TextArea, row: SearchRow[TextArea]) {
  const texts: Partial<Record<string, string>> = { text: row.text, ...('title' in row ? { title: row.title } : {}) };
  return fieldsOf(area).flatMap(field => {
    const found = printedWords(texts[field] ?? '');
    return [found.map(({ word }) => word).join(' '), found.flatMap(wordForms).join(' ')];
  });
}

export function insertSearch<Area extends SearchArea>(db: SearchWriter, area: Area, rows: Iterable<SearchRow[Area]>) {
  if (isAyah(area)) insertRows(db, area, AYAH_COLUMNS, rows as Iterable<AyahRow>, ayahValues);
  else insertRows(db, area, columnsOf(area), rows as Iterable<SearchRow[TextArea]>, row => textValues(area, row));
}

const inAnyForm = ({ forms, apart, begun }: AskedWord) =>
  `(${[...forms.map(each => quoted(each.form, each.begun)), ...apart.map(way => quoted(way, begun))].join(' OR ')})`;

async function searchTexts(db: SearchDb, area: TextArea, { query, kinds, parent, limit, offset = 0 }: SearchRequest): Promise<SearchGroup[]> {
  const asked = askedWords(query);
  if (!asked.length) return [];
  const typedIn = (begun: boolean) => `{${fieldsOf(area).join(' ')}} : (${typedWays(asked).map(way => quoted(way, begun)).join(' OR ')})`;
  const matching = `SELECT rowid AS id FROM search_${area} WHERE search_${area} MATCH ?`;
  return groupsOf(await db.getAllAsync<HitRow>(`
    WITH found AS MATERIALIZED (SELECT rowid AS id, bm25(search_${area}, ${weightsOf(area).join(', ')}) AS score FROM search_${area} WHERE search_${area} MATCH ?),
    whole AS MATERIALIZED (${matching}), begun AS MATERIALIZED (${matching}),
    ranked AS (SELECT id, kind, ref, part, score, (id IN whole) + (id IN begun) AS typed FROM found JOIN search_${area}_item USING (id)
      WHERE (? OR kind IN (SELECT value FROM json_each(?))) AND (? OR parent = ?)),
    best AS (SELECT *, row_number() OVER (PARTITION BY kind, ref ORDER BY typed DESC, score, id) AS nth FROM ranked),
    placed AS (SELECT *, row_number() OVER (PARTITION BY kind ORDER BY typed DESC, score, id) AS place, count(*) OVER (PARTITION BY kind) AS total
      FROM best WHERE nth = 1)
    SELECT kind, ref, part, typed > 0 AS together, 0 AS inside, total FROM placed WHERE place > ? AND (? OR place <= ?) ORDER BY typed DESC, score, id`,
  asked.map(inAnyForm).join(' AND '), typedIn(false), typedIn(true),
  kinds ? 0 : 1, JSON.stringify(kinds ?? []), parent === undefined ? 1 : 0, parent ?? '', offset, limit === undefined ? 1 : 0, offset + (limit ?? 0)));
}

export const search = (db: SearchDb, area: SearchArea, request: SearchRequest) => (isAyah(area) ? searchAyat(db, request) : searchTexts(db, area, request));

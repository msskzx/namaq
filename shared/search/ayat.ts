import { namesApart, typedOrApart } from '../quran/joinedNames';
import { withoutQuestion } from '../quran/questionLetter';
import { emphasizedArticle, looseForms, searchable, searchQuery, spelledWords, type Level } from '../quran/searchText';
import { areaTables, groupsOf, quoted, type HitRow, type SearchDb, type SearchGroup, type SearchItem, type SearchRequest } from './tables';
import { askedForms, isAsked, waits, wordForms, type AskedForm, type Span } from './words';

export type AyahRow = SearchItem & { words: string[] };

// see docs/adr/0041-one-search-finds-whole-words.md
export const AYAH_COLUMNS = ['text', 'text_forms', 'text_order', 'text_loose'] as const;
export const AYAH_SCHEMA = `${areaTables('ayah', AYAH_COLUMNS)}CREATE VIRTUAL TABLE search_ayah_word USING fts5vocab(search_ayah, 'col');\n`;

const CALLED = /^(?:[وف]َ)?[يه]َـ?ٰ/;
const CALLING = /^[وف]?[يه]ا?/;
const EMPHASIZED = /^(?:[وف]َ)?لَ/;
const EMPHASIS = /^[وف]?ل(?=...|(?:هو|هي|من|ما|قد|في|ذو|ذي)$)/;
const JOINED_AND = /^[وف]َ/;
const AND_BEFORE_SHORT = /^[وف](?=..$)/;
const JOINED_TO = /^(?:[وف]َ)?[بل]ِ/;
const TO_BEFORE_SHORT = /^[وف]?[بل](?=(?!كم|نا|له)..$)/;
const SILENT_IN_ORDER = /[اءؤئ]|[يو](?=.)/g;
const WEAK = /[اءؤئيو]/g;
const JOINED_LETTERS = ['', 'ف', 'ب', 'ل', 'فب', 'فل'];
const NO_LETTER = 'ا';
const NO_MATCH = '""';

const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

type AyahWord = { text: string[]; forms: string[]; order: string; loose: string[] };

function ayahWord(printed: string): AyahWord {
  const spelled = spelledWords(printed);
  const text = unique(spelled.map(({ word }) => word));
  const without = (said: RegExp, letters: RegExp) => (said.test(printed) ? text.map(word => word.replace(letters, '')) : []);
  const article = emphasizedArticle(printed);
  const question = withoutQuestion(printed);
  const asked = question ? ayahWord(question) : null;
  const forms = unique([
    ...(asked ? [...asked.text, ...asked.forms] : []),
    ...[...spelled, ...article].flatMap(wordForms), ...article.map(({ word }) => word), ...without(CALLED, CALLING), ...without(EMPHASIZED, EMPHASIS),
    ...without(JOINED_AND, AND_BEFORE_SHORT), ...without(JOINED_TO, TO_BEFORE_SHORT),
  ].filter(form => !text.includes(form)));
  return { text, forms, order: text.length ? text[0].replace(SILENT_IN_ORDER, '') || NO_LETTER : '', loose: unique([...text, ...forms].flatMap(looseForms)) };
}

const partsOf = (words: string[]) => words.flatMap((word, at) => word.split(/\s+/).map(part => ({ at, ...ayahWord(part) }))).filter(({ text }) => text.length);

export function quotedAyah(quote: string, candidates: (match: string, limit: number) => string[], wordsOf: (key: string) => string[]) {
  if (!quote.startsWith('﴿') || !quote.endsWith('﴾') || /[…*]/.test(quote)) return;
  const wanted = partsOf([quote.slice(1, -1)]);
  if (!wanted.length) return;
  const terms = wanted.map(part => '(' + part.text.map(word => quoted(word, false)).join(' OR ') + ')');
  const limit = 12;
  const keys = candidates('text : (' + terms.join(' AND ') + ')', limit);
  if (keys.length === limit) return;
  const matches = keys.filter(key => {
    const printed = partsOf(wordsOf(key));
    return printed.some((_, start) => wanted.every((part, i) => printed[start + i]?.text.some(word => part.text.includes(word))));
  });
  return matches.length === 1 ? matches[0] : undefined;
}

export function ayahValues({ words }: AyahRow): string[] {
  const parts = partsOf(words);
  const joined = (of: (part: AyahWord) => string[]) => parts.flatMap(of).join(' ');
  return [joined(({ text }) => text), joined(({ forms }) => forms), joined(({ order }) => [order]), joined(({ loose }) => loose)];
}

const inOrder = (words: string[], begun: boolean) => `text_order : (${JOINED_LETTERS.map(letters => quoted(letters + words.join(' '), begun)).join(' OR ')})`;

type AskedAyah = { typed: string[][]; order: string | null; wholeOrder: string | null } & Record<Level, AskedForm[][]>;

function askedAyah(query: string): AskedAyah | null {
  const words = query.trim().split(/\s+/);
  const begun = searchQuery(words[words.length - 1]).strict.join('');
  const { typed, strict, seat, loose } = searchQuery((waits(begun) ? words.slice(0, -1) : words).join(' '));
  if (!strict.length || !searchable(query)) return null;
  const formsOf = (word: string, at: number) => askedForms({ word, printed: typed[at] }, at === strict.length - 1);
  const order = strict.map((word, at) => (at === strict.length - 1 ? word.replace(WEAK, '') : word.replace(SILENT_IN_ORDER, '') || NO_LETTER)).filter(Boolean);
  return {
    typed: strict.map((word, at) => unique([word, seat[at]])),
    order: strict.length > 1 ? inOrder(order, true) : null,
    wholeOrder: strict.length > 1 ? inOrder(strict.map(word => word.replace(SILENT_IN_ORDER, '') || NO_LETTER), false) : null,
    strict: strict.map((word, at) => [...formsOf(word, at), ...formsOf(seat[at], at)]),
    loose: loose.map(formsOf),
  };
}

const COLUMNS: Record<Level, string> = { strict: '{text text_forms}', loose: 'text_loose' };
const wordsIn = (level: Level, asked: AskedAyah, unfinished: boolean) =>
  asked[level].map(forms => `(${forms.map(({ form, begun }) => `${COLUMNS[level]} : ${quoted(form, unfinished && begun)}`).join(' OR ')})`).join(' AND ');

async function insideWords(db: SearchDb, typed: string[]) {
  const holds = typed.map(() => 'instr(term, ?)').join(' OR ');
  const terms = await db.getAllAsync<{ term: string }>(`SELECT term FROM search_ayah_word WHERE col = 'text' AND (${holds})`, ...typed);
  return terms.length ? `text : (${terms.map(({ term }) => quoted(term, false)).join(' OR ')})` : NO_MATCH;
}

async function ayatWritten(db: SearchDb, { query, kinds, parent, limit, offset = 0 }: SearchRequest): Promise<SearchGroup[]> {
  const asked = askedAyah(query);
  if (!asked || (kinds && !kinds.includes('ayah'))) return [];
  const matching = `SELECT id FROM search_ayah JOIN search_ayah_item ON id = search_ayah.rowid JOIN place WHERE search_ayah MATCH ? AND (everywhere OR parent = surah)`;
  const inside = asked.typed.length === 1 ? await insideWords(db, asked.typed[0]) : NO_MATCH;
  return groupsOf(await db.getAllAsync<HitRow>(`
    WITH place AS (SELECT ? AS everywhere, ? AS surah), exact AS MATERIALIZED (${matching}), begun AS MATERIALIZED (${matching}), part AS MATERIALIZED (${matching}),
    loose_exact AS MATERIALIZED (SELECT id FROM (${matching}) WHERE NOT EXISTS (SELECT 1 FROM exact)),
    loose_begun AS MATERIALIZED (SELECT id FROM (${matching}) WHERE NOT EXISTS (SELECT 1 FROM begun) AND NOT EXISTS (SELECT 1 FROM part)),
    typed AS MATERIALIZED (${matching}), typed_whole AS MATERIALIZED (${matching}),
    whole AS (SELECT id FROM begun UNION SELECT id FROM loose_exact UNION SELECT id FROM loose_begun),
    found AS (SELECT id, id NOT IN whole AS inside, id IN whole AND (? OR id IN typed) AS together,
      (id IN exact OR id IN loose_exact) AND (? OR id IN typed_whole) AS ends FROM (SELECT id FROM whole UNION SELECT id FROM part))
    SELECT kind, ref, part, together, inside, count(*) OVER () AS total FROM found JOIN search_ayah_item USING (id)
    ORDER BY inside, together DESC, ends DESC, id LIMIT ? OFFSET ?`,
  parent === undefined ? 1 : 0, parent ?? '',
  wordsIn('strict', asked, false), wordsIn('strict', asked, true), inside, wordsIn('loose', asked, false), wordsIn('loose', asked, true),
  asked.order ?? NO_MATCH, asked.wholeOrder ?? NO_MATCH, asked.order ? 0 : 1, asked.wholeOrder ? 0 : 1, limit ?? -1, offset));
}

export async function searchAyat(db: SearchDb, request: SearchRequest): Promise<SearchGroup[]> {
  const found = await ayatWritten(db, request);
  const apart = namesApart(request.query);
  if (found.length || !apart) return found;
  const pastTheEnd = !!request.offset && (await ayatWritten(db, { ...request, limit: 1, offset: 0 })).length > 0;
  return pastTheEnd ? found : ayatWritten(db, { ...request, query: apart });
}

export const matchedAyahWords = (words: string[], query: string): Span[] => typedOrApart(query, typed => wordsWritten(words, typed));

function wordsWritten(words: string[], query: string): Span[] {
  const asked = askedAyah(query);
  if (!asked) return [];
  const parts = partsOf(words);
  const spans = (found: typeof parts) => [...new Set(found.map(({ at }) => at))].map(at => ({ from: at, to: at }));
  for (const level of ['strict', 'loose'] as const) {
    const isWhole = (part: AyahWord, i: number) => isAsked(level === 'strict' ? [...part.text, ...part.forms] : part.loose, asked[level][i]);
    const runs = parts.flatMap((_, at) => {
      const run = parts.slice(at, at + asked[level].length);
      return run.length === asked[level].length && run.every(isWhole) ? [{ from: run[0].at, to: run[run.length - 1].at }] : [];
    });
    if (runs.length) return runs;
    const apart = asked[level].map((_, i) => parts.filter(part => isWhole(part, i)));
    if (apart.every(found => found.length)) return spans(parts.filter(part => apart.some(found => found.includes(part))));
    if (level === 'strict' && asked.typed.length === 1) {
      const inside = parts.filter(({ text }) => text.some(word => asked.typed[0].some(typed => word.includes(typed))));
      if (inside.length) return spans(inside);
    }
  }
  return [];
}

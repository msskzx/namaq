import { openingOf, passage, type Passage } from '../bookText';
import { compilerOf, sayingStart, type FortyEntry, type FortyGrade, type FortyRecord, type RajabParagraph } from '../hadith';

export function recordWords(record: FortyRecord): { chain?: Passage; saying: Passage } {
  const end = record.isnadEnd ?? 0;
  const saying = passage(record.book, record.number, record.text.slice(end), end > 0);
  return end ? { chain: passage(record.book, record.number, record.text.slice(0, end), true), saying } : { saying };
}

export const sayingOpening = (record: FortyRecord, text: string): Passage => openingOf(recordWords(record).saying, text);

const BLESSING = /^\s*رضي الله (?:تعالى )?عن(?:هما|ها|ه)/u;

export function narratorWords(record: FortyRecord): { words: Passage; text: string; lit: string } | undefined {
  const nodes = record.isnad?.nodes ?? [];
  const lit = nodes[nodes.length - 1]?.label;
  const chain = record.text.slice(0, record.isnadEnd ?? 0);
  const at = lit ? chain.lastIndexOf(lit) : -1;
  if (!lit || at < 0) return undefined;
  const before = chain.slice(0, at).trimEnd();
  const start = before.lastIndexOf(' ') + 1;
  const end = at + lit.length + (chain.slice(at + lit.length).match(BLESSING)?.[0].length ?? 0);
  const text = chain.slice(start, end);
  return { words: passage(record.book, record.number, text, true), text, lit };
}

export const gradeWords = (grade: FortyGrade): Passage => passage(grade.book, grade.shamela, grade.quote);

export const compiledWords = (entry: FortyEntry): Passage => passage(compilerOf(entry).book, entry.shamela, entry.text);

export function rajabPieces(paragraph: RajabParagraph): { page: number; words: Passage }[] {
  const turns = paragraph.turns ?? [];
  return [{ page: paragraph.page, at: 0 }, ...turns].map((turn, i) => ({
    page: turn.page,
    words: passage('ibnrajab', paragraph.shamela, paragraph.text.slice(turn.at, turns[i]?.at ?? paragraph.text.length).trim(), turns.length > 0),
  }));
}

export const fortyOpening = (entry: FortyEntry): Passage => passage(compilerOf(entry).book, entry.shamela, sayingStart(entry.text), true);

import { openingOf, passage, type Passage } from '../bookText';
import { compilerOf, sayingStart, type FortyEntry, type FortyGrade, type FortyRecord, type RajabParagraph } from '../hadith';

export function recordWords(record: FortyRecord): { chain?: Passage; saying: Passage } {
  const end = record.isnadEnd ?? 0;
  const saying = passage(record.book, record.number, record.text.slice(end), end > 0);
  return end ? { chain: passage(record.book, record.number, record.text.slice(0, end), true), saying } : { saying };
}

export const sayingOpening = (record: FortyRecord, text: string): Passage => openingOf(recordWords(record).saying, text);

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

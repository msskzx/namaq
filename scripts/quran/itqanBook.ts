import type { ItqanBookData } from '../../shared/readerBooks';
import type { TurathPage } from './itqanBalagha';
import { spellSigns } from './signs';

// see R0050
export type ItqanPage = TurathPage & { id: number; moved: string[] };

const SERVED_TWICE = 7;
const MISFILED = { id: 942, before: 932, page: 168 };
const FOREWORD = 'مقدمة المؤلف';
const VOLUME = /^المجلد /;
const TITLE = /^<span data-type="title"[^>]*>([^<]*)<\/span>$/;
const MOVED_TITLES = /^((?:<span data-type="title"[^>]*>[^<]*<\/span>\n)+)\.\.\.\n/;

const letters = (text: string) => text.replace(/<[^>]*>[^<]*<\/span>/g, '').replace(/[^ء-غف-ي]/g, '');
const titleOf = (line: string) => line.match(TITLE)?.[1].trim();

export function itqanPages(served: readonly TurathPage[]): ItqanPage[] {
  const pages = served.map((page, i): ItqanPage => {
    const moved = page.text.match(MOVED_TITLES);
    return { ...page, id: i + 1, text: page.text.replace(MOVED_TITLES, ''), moved: moved ? moved[1].trim().split('\n').map(line => titleOf(line)!) : [] };
  });
  for (const page of pages.slice(0, SERVED_TWICE)) {
    const again = pages[page.id - 1 + SERVED_TWICE];
    if (page.page !== again.page || letters(page.text) !== letters(again.text)) throw new Error(`page ${page.id} is not served twice`);
  }
  const misfiled = pages[MISFILED.id - 1];
  if (!misfiled.moved.length) throw new Error(`page ${MISFILED.id} is not the misfiled one`);
  const ordered = pages.flatMap(page => {
    if (page.id <= SERVED_TWICE || page === misfiled) return [];
    return page.id === MISFILED.before ? [{ ...misfiled, page: MISFILED.page }, page] : [page];
  });
  ordered.slice(1).forEach((page, i) => {
    const last = ordered[i];
    const next = page.vol === last.vol ? page.page === last.page + 1 : Number(page.vol) === Number(last.vol) + 1;
    if (!next) throw new Error(`${page.vol}/${page.page} follows ${last.vol}/${last.page}`);
  });
  return ordered;
}

export function itqanChapters(pages: readonly ItqanPage[]): Pick<ItqanBookData, 'entries' | 'breaks'> {
  const moved = new Set(pages.flatMap(page => page.moved).filter(title => !VOLUME.test(title)).map(letters));
  const chapters: ItqanBookData['entries'] = [];
  const breaks: ItqanBookData['breaks'] = [];
  for (const page of pages) {
    const lines = page.text.normalize('NFC').split('\n').filter(line => line.trim());
    lines.forEach((line, i) => {
      const title = titleOf(line) ?? (moved.has(letters(line)) ? line.trim() : undefined);
      const text = title === FOREWORD ? '' : spellSigns(title ?? line).trim();
      if (/[<>]/.test(text)) throw new Error(`${page.vol}/${page.page}: markup in «${text}»`);
      if (title !== undefined) chapters.push([Number(page.vol), spellSigns(title), '']);
      const chapter = chapters[chapters.length - 1];
      if (chapter[2]) chapter[2] += i === 0 && !/[.:؟!»]$/.test(chapter[2]) ? ' ' : '\n';
      if (i === 0) breaks.push([chapters.length - 1, chapter[2].length, Number(page.vol), page.page]);
      chapter[2] += text;
    });
  }
  return { entries: chapters, breaks };
}

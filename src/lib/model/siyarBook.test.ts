import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import people from '@shared/data/tarajim/people.json';
import { SIYAR_PAGES } from '@shared/siyarCites';
import { hasTarjama } from '@shared/tarjamaText';
import { siyarPages } from './siyarPages';
import { SIYAR_READER_VOLUMES, siyarBook } from './siyarBook';

const source = JSON.parse(readFileSync(join(SIYAR_PAGES, 'source.json'), 'utf8'));
const pages = siyarPages();
const book = siyarBook(source, source.volumes, pages);
const volumes = (source.volumes as { number: number; firstPrintedPage: number; lastPrintedPage: number }[]).filter(one => SIYAR_READER_VOLUMES.includes(one.number));
const words = (text: string) => text.split(/\s+/u).filter(Boolean);
// The numbers of the editor's notes on a page, read from that page's notes file, so a bracketed number in the text is
// left out only when it really is a note mark. Three marks in our copy have lost their note text; their place
// mid-sentence shows they are marks all the same.
const MARKS_WITHOUT_NOTE: Record<string, string[]> = { '4:213': ['٣'], '6:177': ['٢'], '6:437': ['١'] };
const notesOn = (part: number, page: number) => {
  const path = join(SIYAR_PAGES, `v${part}`, `${page}.notes.md`);
  const notes = existsSync(path) ? readFileSync(path, 'utf8') : '';
  return new Set([...notes.matchAll(/\(([٠-٩]+)\)/gu)].map(match => match[1]).concat(MARKS_WITHOUT_NOTE[`${part}:${page}`] ?? []));
};
const withoutNoteMarks = (part: number, page: number, text: string) => {
  const notes = notesOn(part, page);
  return text.replace(/\s*\(\s*([٠-٩]+)\s*\)/gu, (mark, number: string) => notes.has(number) ? '' : mark);
};
const authorsWords = (part: number, page: number, printed: string) => words((text => part >= 4
  ? text.replace(/^[٠-٩]+(?: -\s*|\s*\n\s*\n- )([^\n]*)/gmu, (_, name: string) => name.replace(/\*+/gu, ''))
  : text.replace(/^\[[^\n]*\]\s*$/gmu, ''))(withoutNoteMarks(part, page, printed)));

describe('al-Dhahabi\'s Siyar in the book reader (owner, 2026-12-18)', () => {
  const at = new Map(book.breaks.map(([entry, offset, part, page], i) => [`${part}:${page}`, { entry, offset, next: book.breaks[i + 1] }]));
  const pageWords = (part: number, page: number) => {
    const { entry, offset, next } = at.get(`${part}:${page}`)!;
    const until = next && next[2] === part ? next : undefined;
    const parts = [];
    for (let e = entry; e <= (until ? until[0] : book.entries.findLastIndex(one => one[0] === part)); e++) {
      const text = book.entries[e][2];
      parts.push(text.slice(e === entry ? offset : 0, until && e === until[0] ? until[1] : text.length));
    }
    return words(parts.join('\n'));
  };

  it('holds every printed page of our copy word for word under its own page number, without the editor\'s note marks, entry numbers and bracketed headings', () => {
    let held = 0;
    for (const volume of volumes) {
      for (let page = volume.firstPrintedPage; page <= volume.lastPrintedPage; page++) {
        const printed = pages.page(volume.number, page);
        if (printed === undefined) {
          expect(at.has(`${volume.number}:${page}`)).toBe(false);
          continue;
        }
        expect(pageWords(volume.number, page)).toEqual(authorsWords(volume.number, page, printed));
        held++;
      }
    }
    expect(held).toBeGreaterThan(0);
  });

  it('starts a contents row at every numbered entry of the Siyar\'s own volumes', () => {
    for (const volume of volumes.filter(one => one.number >= 4)) {
      const numbered = book.entries.filter(([part, head]) => part === volume.number && /^[٠-٩]+ - /u.test(head));
      const lines = Array.from({ length: volume.lastPrintedPage - volume.firstPrintedPage + 1 }, (_, i) => pages.page(volume.number, volume.firstPrintedPage + i) ?? '')
        .join('\n').match(/^[٠-٩]+(?= -|\s*\n\s*\n- )/gmu) ?? [];
      expect(numbered.map(([, head]) => head.split(' - ')[0])).toEqual(lines);
    }
  });

  it('keeps al-Dhahabi\'s rumz «(٤)» (the four Sunan) after a name, though it is shaped like the editor\'s note mark', () => {
    const text = book.entries.map(([, , words]) => words).join('\n');
    const rumz = volumes.flatMap(volume => Array.from({ length: volume.lastPrintedPage - volume.firstPrintedPage + 1 }, (_, i) => pages.page(volume.number, volume.firstPrintedPage + i) ?? ''))
      .flatMap(page => [...page.matchAll(/^(?:[٠-٩]+ )?- ([^\n*]+?)\s*\*+\s*(\([٠-٩]+\))\s*$/gmu)])
      .map(([, name, mark]) => `${name} ${mark}`);
    expect(rumz.length).toBe(6);
    expect(rumz.filter(one => !text.includes(one))).toEqual([]);
  });

  it('has the first page of every person whose tarjama the app shows', () => {
    const shown = (people as { slug: string; entry: { volume: number; from: string } }[]).filter(person => hasTarjama(person.entry));
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.filter(person => !at.has(`${person.entry.volume}:${Number(person.entry.from)}`)).map(person => person.slug)).toEqual([]);
  });
});

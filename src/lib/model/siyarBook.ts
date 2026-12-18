// see docs/person-tarjama.md
import type { SiyarBookData } from '@shared/readerBooks';
import type { Pages } from './tarjama';

type Volume = { number: number; name: string; firstPrintedPage: number; lastPrintedPage: number };
type Source = { title: string; author: string; editor: string; publisher: string; url: string };

export const SIYAR_READER_VOLUMES = [1, 2, 3, 4, 5, 6];
const SIYAR_OWN_VOLUMES = 4;
const NOTE_MARK = /\s*\(\s*[٠-٩]+\s*\)/gu;
// A bracketed number that ends the name line right after its `*` anchor is al-Dhahabi's own rumz «(٤)» (the four
// Sunan), not the editor's note mark, so it stays; «* (٣) (ع)» is a note mark followed by the rumz.
const RUMZ_AFTER_ANCHOR = /\*\s*$/u;
const withoutNoteMarks = (text: string) => text.replace(NOTE_MARK, (mark, at: number) =>
  RUMZ_AFTER_ANCHOR.test(text.slice(0, at)) && /^[^\S\n]*(?:\n|$)/u.test(text.slice(at + mark.length)) ? mark : '');
const ANCHOR = /\s*\*+/gu;
const NUMBERED = /^([٠-٩]+) -\s*(.*)$/u;
const NUMBER_ALONE = /^[٠-٩]+$/u;
const BRACKETED = /^\[+-?\s*([^\]]+?)\s*:?\s*\]+$/u;

const linesOf = (text: string) => withoutNoteMarks(text).split('\n').map(line => line.trim()).filter(Boolean);

export function siyarBook(source: Source, volumes: Volume[], pages: Pages): SiyarBookData {
  const entries: SiyarBookData['entries'] = [];
  const breaks: SiyarBookData['breaks'] = [];
  for (const volume of volumes.filter(one => SIYAR_READER_VOLUMES.includes(one.number))) {
    const own = volume.number >= SIYAR_OWN_VOLUMES;
    const kept: string[] = [];
    let length = 0;
    const starts: [at: number, page: number][] = [];
    const heads: { at: number; head: string }[] = [];
    const keep = (line: string) => { kept.push(line); length += line.length + 1; };
    for (let page = volume.firstPrintedPage; page <= volume.lastPrintedPage; page++) {
      const printed = pages.page(volume.number, page);
      if (printed === undefined) continue;
      starts.push([length, page]);
      const lines = linesOf(printed);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const bracketed = !own && BRACKETED.exec(line);
        if (bracketed) { heads.push({ at: length, head: bracketed[1].trim() }); continue; }
        const numbered = own && NUMBERED.exec(line);
        const split = own && NUMBER_ALONE.test(line) && lines[i + 1]?.startsWith('- ');
        if (!numbered && !split) { keep(line); continue; }
        const number = numbered ? numbered[1] : line;
        const name = (numbered ? numbered[2] : lines[++i].slice(2)).replace(ANCHOR, '').trim();
        heads.push({ at: length, head: `${number} - ${name}` });
        keep(name);
      }
    }
    const text = kept.join('\n');
    const cuts = heads[0]?.at === 0 ? heads : [{ at: 0, head: volume.name }, ...heads];
    const first = entries.length;
    cuts.forEach((cut, i) => entries.push([volume.number, cut.head, text.slice(cut.at, cuts[i + 1]?.at ?? text.length)]));
    for (const [at, page] of starts) {
      const inside = cuts.findLastIndex(cut => cut.at <= at);
      breaks.push([first + inside, at - cuts[inside].at, volume.number, page]);
    }
  }
  return { source, entries, breaks };
}

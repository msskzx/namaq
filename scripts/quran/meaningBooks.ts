import type { PageBreak } from '../../shared/bookReader';
import type { GharibData, MufradatData } from '../../shared/quran/gharib';
import type { AddedEntry, MeaningBook } from '../../shared/quran/meaningBooks';
import { OPENS, authorText, type TurathPage } from './gharib';

// see docs/plans/book-reader.md
const letters = (text: string) => text.replace(/[^ء-غف-ي٠-٩]/g, '');
const SEPARATOR = /^\*(\s*\*)*$/;
const ENDS_SENTENCE = /[.:؟!»]$/;

type Extra = Pick<{ surah: number; ayah: number; head: string }, 'surah' | 'ayah' | 'head'>;
type Placed = { page: number; line: string; held: number; open: boolean };

export function bookAround(pages: readonly TurathPage[], texts: readonly string[], extraOf: (line: Placed) => Extra | 'apart' | 'joined'): MeaningBook {
  const at: [entry: number, offset: number][] = [];
  let stream = '';
  texts.forEach((text, entry) => [...text].forEach((_, offset) => {
    const letter = letters(text[offset]);
    if (!letter) return;
    stream += letter;
    at.push([entry, offset]);
  }));
  const added: AddedEntry[] = [];
  const breaks: PageBreak[] = [];
  let cursor = 0;
  let printed = 0;
  let open = false;
  for (const { text, page } of pages) {
    const start = (entry: number, offset: number) => {
      if (page !== printed) breaks.push([entry + added.length, offset, 1, page]);
      printed = page;
    };
    let first = true;
    for (const raw of authorText(text).split('\n')) {
      const line = raw.trim();
      const own = letters(line);
      if (!line || SEPARATOR.test(line) || (!own && !open)) continue;
      if (own && stream.startsWith(own, cursor)) {
        const [entry, offset] = at[cursor];
        let from = offset;
        while (from > 0 && !/\s/.test(texts[entry][from - 1])) from--;
        start(entry, from);
        cursor += own.length;
        open = first = false;
        continue;
      }
      const held = cursor ? at[cursor - 1][0] + 1 : 0;
      const extra = extraOf({ page, line, held, open });
      if (extra === 'apart') { open = false; continue; }
      const last = added.at(-1);
      if (extra === 'joined') {
        if (!open || !last) throw new Error(`page ${page}: nothing to join «${line}» to`);
        last[4] += first && !ENDS_SENTENCE.test(last[4]) ? ' ' : '\n';
        if (page !== printed) breaks.push([held + added.length - 1, last[4].length, 1, page]);
        printed = page;
        last[4] += line;
      } else {
        start(held, 0);
        added.push([held, extra.surah, extra.ayah, extra.head, line]);
        open = true;
      }
      first = false;
    }
  }
  if (cursor !== stream.length) throw new Error(`the pages lose the entries at «${stream.slice(cursor, cursor + 40)}»`);
  breaks.slice(1).forEach(([, , , page], i) => { if (page <= breaks[i][3]) throw new Error(`page ${page} follows ${breaks[i][3]}`); });
  return { added, breaks };
}

const MISPRINTED = { served: 281, page: 234, printed: 284 };
const SURAH_TITLE = /^سُ?ورة\s/;
const NUMBER = /^([٠-٩]+)/;
const latin = (text: string) => Number([...text].map(digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).join(''));

export function gharibBook(served: readonly TurathPage[], data: Pick<GharibData, 'entries'>): MeaningBook {
  if (served[MISPRINTED.served - 1].page !== MISPRINTED.page) throw new Error(`page ${MISPRINTED.served} is not the misprinted one`);
  const pages = served.map((page, i) => (i === MISPRINTED.served - 1 ? { ...page, page: MISPRINTED.printed } : page));
  let surah = 0;
  return bookAround(pages, data.entries.map(entry => entry[3]), ({ line, held, open }) => {
    if (SURAH_TITLE.test(line)) { surah++; return 'apart'; }
    const numbered = line.match(NUMBER);
    const before = data.entries[held - 1];
    if (open && (!surah || (!numbered && !OPENS.test(line)))) return 'joined';
    return { surah, ayah: numbered ? latin(numbered[1]) : before?.[0] === surah ? before[4][0][0] : 0, head: '' };
  });
}

const PREFACE = 'مقدمة المؤلف';
const PREFACE_PAGES = [53, 56];
const LAST_PAGE = 895;

export function mufradatBook(served: readonly TurathPage[], data: Pick<MufradatData, 'entries'>): MeaningBook {
  const pages = served.filter(({ page }) => page >= PREFACE_PAGES[0] && page <= LAST_PAGE);
  return bookAround(pages, data.entries.map(([head, , , , text]) => `${head}\n${text}`), ({ page, line, open }) => {
    if (page <= PREFACE_PAGES[1]) return open ? 'joined' : { surah: 0, ayah: 0, head: PREFACE };
    if (/^كتاب\s/.test(line)) return { surah: 0, ayah: 0, head: line };
    if (/^[٠-٩]+\s*-$/.test(line)) return 'apart';
    if (open) return 'joined';
    throw new Error(`page ${page}: «${line}» has no place`);
  });
}

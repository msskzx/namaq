export const SIYAR_PAGES = 'data/history/sources/siyar-alam-al-nubala-risalah';
export const SIYAR_URL = /^https:\/\/shamela\.ws\/book\/10906\/(\d+)$/;
export const flat = (text: string) => text.replace(/\s+/g, ' ').trim();
const NOTE_MARK = /\s*\(\s*[٠-٩]+\s*\)/g;
export const withoutNoteMarks = (text: string) => text.replace(NOTE_MARK, '');
export const siyarPieces = (text: string) => text.split('…').map(flat).filter(Boolean);

export type Cite = { text: string; url: string; cite: string };
export type HeldQuotes = Record<string, readonly string[]>;
export type CitedPages = { volume: number; pages: number[] };

export function citesOf(value: unknown, found: Cite[] = []): Cite[] {
  if (Array.isArray(value)) value.forEach(each => citesOf(each, found));
  else if (value && typeof value === 'object') {
    const { text, url, cite } = value as Record<string, unknown>;
    if (typeof text === 'string' && typeof url === 'string' && typeof cite === 'string' && SIYAR_URL.test(url)) found.push({ text, url, cite });
    Object.values(value).forEach(each => citesOf(each, found));
  }
  return found;
}

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
const number = (digits: string) => Number([...digits].map(digit => DIGITS.includes(digit) ? DIGITS.indexOf(digit) : digit).join(''));
export const EDITORS_HEADING = 'من عناوين المحققين';
const LABEL = new RegExp(`^سير أعلام النبلاء، (?:(السيرة|ج) ([٠-٩0-9]+)|سيرة الخلفاء الراشدين)، ص (.+?)(?:، ${EDITORS_HEADING})?$`);
const SHAMELA_PARTS_BEFORE = 3;
const CALIPHS_VOLUME = 3;

export function citedPages(cite: string): CitedPages {
  const label = LABEL.exec(cite);
  if (!label) throw new Error(`not a Siyar page label: ${cite}`);
  const volume = label[1] ? number(label[2]) + (label[1] === 'ج' ? SHAMELA_PARTS_BEFORE : 0) : CALIPHS_VOLUME;
  const pages = label[3].split(/,\s*/).flatMap(part => {
    const [from, to = from] = part.split(/[-–]/).map(each => number(each.trim()));
    if (!(from > 0) || to < from) throw new Error(`bad pages in ${cite}`);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i);
  });
  return { volume, pages };
}

const EDGE = /^$|[\s\p{P}\p{S}]/u;

export function holdsWhole(page: string, piece: string): boolean {
  for (let at = page.indexOf(piece); at >= 0; at = page.indexOf(piece, at + 1)) {
    if (EDGE.test(page[at - 1] ?? '') && EDGE.test(page[at + piece.length] ?? '')) return true;
  }
  return false;
}

export const pageId = (url: string) => SIYAR_URL.exec(url)![1];

export function heldQuotes(cites: readonly Cite[], pageText: (volume: number, page: number) => string | undefined): HeldQuotes {
  const held = new Map<string, Set<string>>();
  const failed = new Set<string>();
  for (const { text, url, cite } of cites) {
    const key = `${pageId(url)}\n${text}`;
    const { volume, pages } = citedPages(cite);
    const near = flat(withoutNoteMarks([...pages, pages[pages.length - 1] + 1].map(page => pageText(volume, page) ?? '').join(' ')));
    const pieces = siyarPieces(text);
    if (!pieces.length || !pieces.every(piece => holdsWhole(near, piece))) failed.add(key);
    else held.set(key, new Set());
  }
  const out: Record<string, string[]> = {};
  for (const key of [...held.keys()].filter(key => !failed.has(key)).sort()) {
    const [id, text] = [key.slice(0, key.indexOf('\n')), key.slice(key.indexOf('\n') + 1)];
    (out[id] ??= []).push(text);
  }
  return out;
}

export function isnadOf({ quotes, report }: {
  quotes: { anchor: string }[];
  report?: { frame?: string[]; isnadSpan?: string };
}, citations: { selector: { id: string }; raw: string; anchor: string }[]): string | undefined {
  const ids = report?.isnadSpan ? [report.isnadSpan] : report?.frame ?? [];
  const words = ids.map(id => {
    const found = citations.find(({ selector }) => selector.id === id);
    if (!found) throw Error('Missing isnad ' + id);
    const [page, start, end] = JSON.parse(found.anchor);
    let length = found.raw.length;
    for (const quote of quotes) {
      const [source, from, to] = JSON.parse(quote.anchor);
      if (source === page && Number(to) >= Number(end) && Number(from) < Number(end)) {
        length = Math.min(length, Math.max(0, Number(from) - Number(start)));
      }
    }
    return found.raw.slice(0, length);
  }).filter(Boolean);
  return words.length ? flat(withoutNoteMarks(words.join(' '))) : undefined;
}

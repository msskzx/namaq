import { pinnedJson } from '../inputs/pinned';
import { ORDER_AIMS, ORDER_LINKS, type Aim } from '../../shared/quran/surahOrder';

const sources = { nazm: 9098, masaid: 1404, tanasuq: 9992 } as const;
type Page = { text: string; vol: string; page: number };
const books = new Map<string, Page[]>();
for (const [book, id] of Object.entries(sources)) books.set(book, pinnedJson<{ pages: Page[] }>(`turath-${id}`).pages);

const letters = (text: string) => text.replace(/﷾/g, 'سبحانه وتعالى').normalize('NFKD').replace(/<[^>]+>/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[^ء-غف-ي]/g, '');
const OWN_LEAD = /(مقصودهات?|مقصودسورةالفاتحة)?[وف]?$/;
const OTHER_AIM = /(?<!لل)مقصود/;
const STATES_ITS_AIM_TWICE = new Set(['50', '55']);
const lastPage = new Map<string, number>();
let checked = 0;
for (const [kind, quotes] of Object.entries({ aim: ORDER_AIMS, link: ORDER_LINKS })) {
  for (const [surah, quote] of Object.entries(quotes)) {
    const { src } = quote;
    const typos: Aim['typos'] = 'typos' in quote ? quote.typos : undefined;
    const text = (typos ?? []).reduce((ours, [fixed, copy]) => ours.replace(fixed, copy), quote.text);
    if (kind === 'link' && Number(surah) > 41) continue;
    const pages = books.get(src.book)!;
    const first = pages[src.sh - 1];
    if (kind === 'aim' && src.sh <= (lastPage.get(src.book) ?? 0)) throw new Error(`aim ${surah}: its page does not come after the surah before it`);
    if (kind === 'aim') lastPage.set(src.book, src.sh);
    if (!first || first.page !== src.page || (src.vol !== undefined && Number(first.vol) !== src.vol)) throw new Error(`${kind} ${surah}: wrong printed page`);
    const passage = pages.slice(src.sh - 1).filter(page => page.vol === first.vol && page.page >= src.page && page.page <= (src.to ?? src.page));
    const source = letters(passage.map(page => page.text.split('_________')[0]).join(' '));
    let at = 0;
    for (const piece of text.split('…').map(letters).filter(Boolean)) {
      const found = source.indexOf(piece, at);
      if (found < 0) throw new Error(`${kind} ${surah}: quotation absent from its cited page`);
      if (kind === 'aim' && !STATES_ITS_AIM_TWICE.has(surah) && source.slice(at, found).replace(OWN_LEAD, '').match(OTHER_AIM)) throw new Error(`aim ${surah}: the book turns to another aim before these words`);
      at = found + piece.length;
    }
    checked++;
  }
}
console.log(`Verified ${checked} quotations against three checksum-pinned source editions.`);

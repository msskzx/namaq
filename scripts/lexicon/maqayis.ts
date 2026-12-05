import { letters, type TurathPage } from '../quran/gharib';
import type { MaqayisEntry } from '../../shared/lexicon/maqayis';

// see docs/plans/muajam.md
const FOOTNOTES = /\n_{5,}\n[^]*$/;
const NOTE_MARK = / ?\(\^[٠-٩]+\)/g;
const NOTE_IN_PAREN = / ?\(\^[٠-٩]+»/g;
const TITLE = /<span data-type='title'[^>]*>([^<]*)<\/span>/g;
const ROOT = /^[ء-ي]{2,5}$/;
const VERSE = /…|^\*|\*$/;

export const bodyOf = (text: string) => text.replace(FOOTNOTES, '').replace(NOTE_IN_PAREN, ')').replace(NOTE_MARK, '').normalize('NFC');

const runsOn = (before: string) => {
  const last = before.split('\n').at(-1)!.trimEnd();
  return /[ء-يً-ْ،]$/.test(last) && !VERSE.test(last);
};

export function readMaqayis(pages: TurathPage[]): MaqayisEntry[] {
  const start = pages.findIndex(page => page.vol === '1');
  if (start < 0) throw new Error('maqayis: no volume 1');
  const entries: MaqayisEntry[] = [];
  let open: { title: string; vol: number; from: number; to: number; text: string } | null = null;
  const close = () => {
    if (!open) return;
    const text = open.text.trim();
    const key = letters(open.title).replace(/^[[(]|[\])]$/g, '');
    if (text) entries.push([ROOT.test(key) ? key : '', open.vol, open.from, open.to, text]);
  };
  pages.slice(start).forEach(page => {
    const vol = Number(page.vol);
    if (!Number.isInteger(vol) || !page.page) throw new Error(`maqayis: page without volume or number (${page.vol} ${page.page})`);
    const body = bodyOf(page.text);
    const parts = body.split(TITLE);
    parts.forEach((part, i) => {
      if (i % 2 === 1) {
        close();
        open = { title: part.trim(), vol, from: page.page, to: page.page, text: `${part.trim()}\n` };
        return;
      }
      const text = i === 0 ? part : part.replace(/^\n/, '');
      if (!open) open = { title: '', vol, from: page.page, to: page.page, text: '' };
      if (i === 0 && open.text) {
        const joined = runsOn(open.text) ? ' ' : '\n';
        open.text = `${open.text.trimEnd()}${joined}${text.trimStart()}`;
      } else open.text += text;
      if (text.trim()) open.to = page.page;
    });
  });
  close();
  return entries;
}

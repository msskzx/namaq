import { letters, type TurathPage } from '../quran/gharib';
import type { MaqayisEntry } from '../../shared/lexicon/maqayis';

// see docs/plans/muajam.md
const FOOTNOTES = /\n_{5,}\n[^]*$/;
const NOTE_MARK = / ?\(\^[٠-٩]+\)/g;
const NOTE_IN_PAREN = /\(([^()\n]*?) ?\(\^[٠-٩]+»/g;
const NOTE_OVER_PAREN = / ?\(\^[٠-٩]+»/g;
const NOTE_IN_BRACES = / ?\(¬(?:[٠-٩]+|\*\))/g;
const TITLE = /<span data-type='title'[^>]*>([^<]*)<\/span>([^\n]*)/g;
const MID_WORD = /^[ء-يً-ْ]/;
const NOTE_NUMBER = /^[\s.]*[٠-٩]+\.?\s*$/;
const VOLUME_END = /تم الجزء[^]*$|\n+قد وقعت الفراغة من كتابة[^]*$/;
const UNIT = /^(?:كتاب|باب)$/;
const EDITOR_PAGES = /^<span data-type='title'[^>]*>تفسير الإشارات إلى بعض المراجع<\/span>/;
const ROOT = /^[ء-ي]{2,5}$/;
const UNMARKED = /(^|\n)([ء-ي]{2,5})\n(?=ال[ء-ي]+ و(?:ال)?[ء-ي]+)/g;
const VERSE = /…|^\*|\*$/;

const opened = (before: string) => {
  const line = before.slice(before.lastIndexOf('\n') + 1).replace(/\((?:\^|¬)[٠-٩*]+[)»]?/g, '');
  return line.split('(').length > line.split(')').length;
};

export const bodyOf = (text: string) =>
  text.replace(FOOTNOTES, '').replace(NOTE_IN_PAREN, '($1)')
    .replace(NOTE_OVER_PAREN, (mark, at: number, whole: string) => (opened(whole.slice(0, at)) ? ')' : ''))
    .replace(NOTE_IN_BRACES, '').replace(NOTE_MARK, '').normalize('NFC');

const keyOf = (title: string) => {
  const words = title.split(/\s+/);
  const first = words.length <= 2 && !UNIT.test(words[0]) ? letters(words[0]).replace(/^[[(]|[\])]$/g, '') : '';
  return ROOT.test(first) ? first : '';
};

const runsOn = (before: string) => {
  const last = before.split('\n').at(-1)!.trimEnd();
  return /[ء-يً-ْ،]$/.test(last) && !VERSE.test(last);
};

type Piece = { title: string; line: string } | string;

function piecesOf(body: string): Piece[] {
  const pieces: Piece[] = [];
  let from = 0;
  for (const match of body.matchAll(TITLE)) {
    const [whole, title, rest] = match;
    if (MID_WORD.test(rest)) continue;
    pieces.push(body.slice(from, match.index));
    const after = NOTE_NUMBER.test(rest) ? '' : rest.trim();
    pieces.push({ title: title.trim(), line: `${title.trim()}${after && !/^[\])]/.test(after) ? ' ' : ''}${after}` });
    from = match.index! + whole.length;
  }
  pieces.push(body.slice(from));
  return pieces.map(piece => (typeof piece === 'string' ? piece.replace(TITLE, '$1$2') : piece));
}

export function readMaqayis(pages: TurathPage[]): MaqayisEntry[] {
  const start = pages.findIndex(page => page.vol === '1');
  if (start < 0) throw new Error('maqayis: no volume 1');
  const entries: MaqayisEntry[] = [];
  type Open = { key: string; vol: number; from: number; to: number; text: string; id: number };
  let open = null as Open | null;
  let ended = '';
  const close = () => {
    const text = open?.text.trim();
    if (open && text) entries.push([open.key, open.vol, open.from, open.to, text, open.id]);
    open = null;
  };
  pages.slice(start).forEach((page, i) => {
    const id = start + i + 1;
    const vol = Number(page.vol);
    if (!Number.isInteger(vol) || !page.page) throw new Error(`maqayis: page without volume or number (${page.vol} ${page.page})`);
    if (ended === page.vol || EDITOR_PAGES.test(page.text)) { ended = page.vol; return; }
    if (open && open.vol !== vol) close();
    const cut = bodyOf(page.text);
    if (VOLUME_END.test(cut)) ended = page.vol;
    const body = cut.replace(VOLUME_END, '').replace(UNMARKED, "$1<span data-type='title'>$2</span>\n");
    piecesOf(body).forEach((piece, j) => {
      if (typeof piece !== 'string') {
        close();
        open = { key: keyOf(piece.title), vol, from: page.page, to: page.page, text: `${piece.line}\n`, id };
        return;
      }
      const text = j === 0 ? piece : piece.replace(/^\n/, '');
      open ??= { key: '', vol, from: page.page, to: page.page, text: '', id };
      if (j === 0 && open.text) open.text = `${open.text.trimEnd()}${runsOn(open.text) ? ' ' : '\n'}${text.trimStart()}`;
      else open.text += text;
      if (text.trim()) open.to = page.page;
    });
  });
  close();
  return entries;
}

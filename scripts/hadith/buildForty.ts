// see docs/audits/2026-11-18-hadith-sources.md
import { readFileSync } from 'node:fs';
import { pinnedJson, readLock } from '../inputs/pinned';

import { COLLECTOR, type AppForty, type AppIsnad, type FortyGrade, type FortyRecord } from '../../shared/hadith';
import { layoutIsnad } from '../../src/lib/model/isnadGraph';
import { spellSigns } from '../quran/signs';
import { readDecisions, type TextFix } from './decisions';

interface Page { text: string; vol?: string; page?: number }

export const BOOKS = {
  nawawi: { id: 12836, title: 'الأربعون النووية', edition: 'دار المنهاج، بيروت، ط١، ١٤٣٠هـ، عناية قصي محمد نورس الحلاق وأنور بن أبي بكر الشيخي' },
  bukhari: { id: 1681, title: 'صحيح البخاري', edition: 'السلطانية، بولاق ١٣١١هـ، مصوّرة دار طوق النجاة ١٤٢٢هـ' },
  muslim: { id: 1727, title: 'صحيح مسلم', edition: 'تحقيق محمد فؤاد عبد الباقي، عيسى البابي الحلبي، القاهرة ١٣٧٤هـ' },
  tirmidhi: { id: 1435, title: 'سنن الترمذي', edition: 'تحقيق أحمد شاكر وآخرين، مصطفى البابي الحلبي، مصر، ط٢، ١٣٩٥هـ' },
  nasai: { id: 829, title: 'سنن النسائي', edition: 'المطبعة المصرية، المكتبة التجارية الكبرى، القاهرة، ط١، ١٣٤٨هـ، بترقيم عبد الفتاح أبي غدة' },
  abudawud: { id: 1726, title: 'سنن أبي داود', edition: 'تحقيق محمد محيي الدين عبد الحميد، المكتبة العصرية، صيدا وبيروت' },
  ibnmajah: { id: 1198, title: 'سنن ابن ماجه', edition: 'تحقيق محمد فؤاد عبد الباقي، دار إحياء الكتب العربية، عيسى البابي الحلبي' },
  daraqutni: { id: 9771, title: 'سنن الدارقطني', edition: 'تحقيق شعيب الأرنؤوط وآخرين، مؤسسة الرسالة، بيروت، ط١، ١٤٢٤هـ' },
  bayhaqi: { id: 7861, title: 'السنن الكبرى للبيهقي', edition: 'تحقيق محمد عبد القادر عطا، دار الكتب العلمية، بيروت، ط٣، ١٤٢٤هـ' },
  ahmad: { id: 25794, title: 'مسند أحمد', edition: 'تحقيق شعيب الأرنؤوط وآخرين، مؤسسة الرسالة، ط١، ١٤٢١هـ' },
  darimi: { id: 21795, title: 'مسند الدارمي', edition: 'تحقيق حسين سليم أسد الداراني، دار المغني، الرياض، ط١، ١٤١٢هـ' },
  muwatta: { id: 1699, title: 'موطأ مالك', edition: 'رواية يحيى الليثي، تحقيق محمد فؤاد عبد الباقي، دار إحياء التراث العربي، بيروت، ١٤٠٦هـ' },
  abd: { id: 13170, title: 'المنتخب من مسند عبد بن حميد', edition: 'تحقيق صبحي البدري السامرائي ومحمود محمد خليل الصعيدي، مكتبة السنة، القاهرة، ط١، ١٤٠٨هـ' },
  ibnrajab: { id: 4268, title: 'جامع العلوم والحكم', edition: 'لابن رجب الحنبلي، تحقيق شعيب الأرنؤوط وإبراهيم باجس، مؤسسة الرسالة، بيروت، ط٧، ١٤١٧هـ' },
} as const;
type BookKey = keyof typeof BOOKS;
export type RecordBook = Exclude<BookKey, 'nawawi' | 'ibnrajab'>;
const pinOf = (id: number) => readLock()[`turath-${id}`].sha256;

export function load(id: number): Page[] {
  return pinnedJson<{ pages: Page[] }>(`turath-${id}`).pages;
}

export const AR = '٠١٢٣٤٥٦٧٨٩';
export const ar = (n: number) => String(n).replace(/\d/g, d => AR[+d]);
export const en = (s: string) => Number(s.replace(/[٠-٩]/g, d => String(AR.indexOf(d))));

const RECORD_LINE = /^\s*(?:[٠-٩]+ - |(?:[٠-٩]+ ?)?(?:- )?(?:م(?: [٠-٩]+)? ?)?(?:- )?\([٠-٩]+\)(?: -)?\s|<span data-type="title")/;

export function withoutNotes(text: string, recordLine = RECORD_LINE): string {
  const [first, ...rest] = text.split(/\n?_{5,}|<hr\s*\/?>|\n\[تعليق المحقق\]/);
  return [first, ...rest.map(part => {
    const lines = part.split('\n');
    const at = lines.findIndex(line => recordLine.test(line));
    return at < 0 ? '' : lines.slice(at).join('\n');
  })].join('\n');
}

export function body(text: string, marks?: RegExp, recordLine?: RegExp): string {
  return spellSigns(withoutNotes(text, recordLine))
    .replace(marks ?? /$^/g, '')
    .replace(/(?:\([٠-٩]+\) ?)?<span data-type=["']title["'][^>]*>(.*?)<\/span>/g, '\n⟪باب⟫$1\n')
    .replace(/<a href="inr:\/\/man-(\d+)">([^<]*)<\/a>/g, '⁅$1⁆$2⁆')
    .replace(/<[^>]+>/g, '')
    .replace(/\(\^[٠-٩]+\)/g, '')
    .replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ');
}

export function joined(pages: Page[], marks?: RegExp, recordLine?: RegExp): string {
  return pages.map((p, i) => `⟦${p.vol ?? 1}:${p.page ?? 0}:${i + 1}⟧${body(p.text, marks, recordLine)}`).join('\n');
}

const NUMBERED_LINE = /^\s*(?:[٠-٩]+ ?- |<span data-type=["']title["'])/;

const BARE_MARKS: Partial<Record<RecordBook, RegExp>> = { ahmad: / ?\([٠-٩]+\)/g };

export function cut(book: string, start: number, end: number) {
  const before = /⟦(\d+):(\d+):(\d+)⟧/.exec(book.slice(book.lastIndexOf('⟦', start)));
  const pages = [`${before![1]}:${before![2]}`];
  const raw = book.slice(start, end);
  for (const m of raw.matchAll(/⟦(\d+):(\d+):\d+⟧|⦗([٠-٩]+)⦘/g)) pages.push(m[1] ? `${m[1]}:${m[2]}` : `${pages[0].split(':')[0]}:${en(m[3])}`);
  const marked = raw.replace(/⟦[\d:]*⟧?/g, ' ').replace(/⦗[٠-٩]+⦘/g, ' ').replace(/\s+/g, ' ').replace(/\s+([،.:؛])/g, '$1').trim();
  return { shamela: Number(before![3]), volume: Number(pages[0].split(':')[0]), pages: [...new Set(pages.map(p => Number(p.split(':')[1])))].sort((a, b) => a - b), ...narrated(marked) };
}

const MODES = /(?:^|\s)(?:حدثنا|حدثني|أخبرنا|أخبرني|عن|سمعت|سمع|أنبأنا)[\s:،]*$/;
export const bare = (text: string) => text.replace(/[\u064B-\u0652\u0670]/g, '');
const modeOf = (between: string) => (MODES.test(bare(between)) ? between.replace(/\s+([،.:؛])/g, '$1').replace(/^[\s،,:.]+|[\s،,:]+$/g, '') : undefined);

export function narrated(marked: string) {
  const text = marked.replace(/⁅\d+⁆([^⁆]*)⁆/g, '$1').replace(/\s+([،.:؛])/g, '$1');
  const quote = text.search(/[«"]/);
  const links: { name: string; mode: string }[] = [];
  let plain = '';
  let since = 0;
  let single = true;
  for (const part of marked.split(/(⁅\d+⁆[^⁆]*⁆)/)) {
    const link = part.match(/⁅\d+⁆([^⁆]*)⁆/);
    if (!link) { plain += part; continue; }
    if (quote >= 0 && plain.replace(/\s+([،.:؛])/g, '$1').length >= quote) break;
    const mode = modeOf(since ? plain.slice(since) : plain.replace(/^[\s٠-٩()/-]*(?:\(?م\)?(?: [٠-٩]+)?\s)?[\s٠-٩()/-]*/, ''));
    if (!mode || /[٠-٩«»"؟]/.test(mode)) single = false;
    if (/(?:^|[\s(])ح(?:[\s).]|$)/.test(plain)) single = false;
    links.push({ name: link[1].replace(/[،,:.\s]+$/, '').trim(), mode: mode ?? '' });
    plain += link[1];
    since = plain.length;
  }
  return { text, ...(quote > 0 ? { isnadEnd: quote } : {}), ...(single && links.length > 1 ? { chain: links } : {}) };
}

export const bareText = (text: string) => bare(text).replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ');

function numberedRecord(key: RecordBook, book: string, n: number, near?: string) {
  const heads = [...book.matchAll(new RegExp(`(?<=^|\\n|⟧)\\s*${ar(n)} ?- `, 'g'))];
  for (const head of heads) {
    const from = head.index! + head[0].length;
    const next = book.slice(from).search(/(?:^|\n|⟧)\s*(?:[٠-٩]+ ?- |⟪باب⟫|بَابٌ?[ُ:]? |﴿)/m);
    const record = { book: key, number: n, ...cut(book, head.index!, next < 0 ? book.length : from + next) };
    if (!near || bareText(record.text).includes(bareText(near))) return record;
  }
  throw new Error(`${key} ${n}${near ? ` («${near}»)` : ''} not found`);
}

const ROUTE_HEAD = '((?:[٠-٩]+ ?)?(?:- )?(?:م(?: [٠-٩]+)? ?)?(?:- )?)\\(';
const NEXT_ROUTE = new RegExp(`(?:^|\\n|⟧)\\s*(?:${ROUTE_HEAD}[٠-٩]+\\)(?: -)?\\s|⟪باب⟫)`, 'm');

export function matchesRoute(route: string | undefined, keep?: string[]) {
  return !keep || (route !== undefined && keep.includes(route));
}

export function muslimRoutes(book: string, n: number, keep?: string[]) {
  const re = new RegExp(`(?:^|\\n|⟧)\\s*${ROUTE_HEAD}${ar(n)}\\)(?: -)?\\s`, 'g');
  const routes = [...book.matchAll(re)].map(m => {
    const start = m.index! + m[0].search(/[^\s⟧]/);
    const from = m.index! + m[0].length;
    const next = book.slice(from).search(NEXT_ROUTE);
    const { text, shamela, volume, pages } = cut(book, start, next < 0 ? book.length : from + next);
    const route = m[1].replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
    return { book: 'muslim', number: n, route, shamela, volume, pages, text };
  }).filter(r => matchesRoute(r.route, keep)).sort((a, b) => (keep ? keep.indexOf(a.route) - keep.indexOf(b.route) : 0));
  if (!routes.length) throw new Error(`Muslim ${n} not found`);
  return routes;
}

function nawawiEntries(pages: Page[]) {
  const entries: { n: number; heading: string; shamela: number; pages: number[]; text: string }[] = [];
  for (const [i, p] of pages.entries()) {
    const head = p.text.match(/<span data-type="title"[^>]*>(الحديث [^<]+)<\/span>/);
    const text = body(p.text).replace(/⟪باب⟫[^\n]*\n/, '').replace(/\s+/g, ' ').trim();
    if (head) entries.push({ n: entries.length + 1, heading: head[1], shamela: i + 1, pages: [p.page!], text });
    else if (entries.length && entries.length <= 42) {
      const last = entries[entries.length - 1];
      last.pages.push(p.page!);
      last.text = `${last.text} ${text}`;
    }
  }
  return entries.slice(0, 42);
}

type Ref = number | { n: number; partial?: boolean; routes?: string[] };
type Erratum = [wrong: string, right: string, witness: string];
interface OtherRef { book: RecordBook; n: number; errata?: Erratum[]; printed?: { pages: number[]; witness: string }; near?: string; route?: string; partial?: boolean; from?: string; mursal?: boolean }
interface GradeRef { by: string; say: string; to?: string; in: string }
interface MapEntry {
  n: number; companion: string; named: string[]; errata?: Erratum[]; alsoFrom?: string[]; bukhari?: Ref[]; muslim?: Ref[];
  others?: OtherRef[]; grades?: GradeRef[]; partial?: boolean; note?: string;
  source?: 'ibnrajab';
}
export const refOf = (ref: Ref) => (typeof ref === 'number' ? { n: ref } : ref);

interface Paragraph { text: string; volume: number; page: number; shamela: number; turns?: { at: number; page: number }[] }
const ENDS = /[.:؟!»"\])﴾]$/;

function ibnRajabChapters(pages: Page[]) {
  const heads = pages.flatMap((p, i) => (/<span data-type="title"[^>]*>الحديثُ? [^<]+<\/span>/.test(p.text) ? [i] : []));
  if (heads.length !== 50) throw new Error(`Ibn Rajab: ${heads.length} chapters, not 50`);
  return heads.map((start, c) => {
    const paragraphs: Paragraph[] = [];
    for (let i = start; i < (heads[c + 1] ?? pages.length); i++) {
      const lines = body(pages[i].text, undefined, NUMBERED_LINE).split('\n').map(line => line.replace(/\s+/g, ' ').replace(/\s+([،.:؛])/g, '$1').trim()).filter(Boolean);
      lines.forEach((line, k) => {
        if (/^⟪باب⟫/.test(line)) return;
        const last = paragraphs[paragraphs.length - 1];
        if (k === 0 && last && !ENDS.test(last.text)) {
          last.turns = [...(last.turns ?? []), { at: last.text.length + 1, page: pages[i].page! }];
          last.text = `${last.text} ${line}`;
        }
        else paragraphs.push({ text: line, volume: Number(pages[i].vol ?? 1), page: pages[i].page!, shamela: i + 1 });
      });
    }
    const heading = /<span data-type="title"[^>]*>(الحديثُ? [^<]+)<\/span>/.exec(pages[start].text)![1].replace(/[\u064B-\u0652]/g, '');
    return { n: c + 1, heading, shamela: start + 1, paragraphs };
  });
}

type Chapter = ReturnType<typeof ibnRajabChapters>[number];
type BuiltRecord = ReturnType<typeof numberedRecord> & { route?: string; partial?: boolean; from?: string; mursal?: boolean };

const marksInOrder = (text: string) => text.replace(/[\u064B-\u0652\u0670]{2,}/g, marks => [...marks].sort().join(''));

function quoteIn(printed: string, say: string, to: string | undefined, where: string) {
  const text = marksInOrder(printed);
  const at = text.indexOf(marksInOrder(say));
  if (at < 0) throw new Error(`${where}: «${say}» not found`);
  const end = to ? text.indexOf(marksInOrder(to), at) : at + say.length;
  if (end < 0) throw new Error(`${where}: «${to}» not found after «${say}»`);
  return { at, quote: printed.slice(at, to ? end + to.length : end) };
}

function gradesOf(n: number, refs: GradeRef[], nawawi: { text: string; pages: number[]; shamela: number }, records: BuiltRecord[], chapter: Chapter): FortyGrade[] {
  return refs.map(({ by, say, to, in: where }) => {
    if (where === 'nawawi') return { by, book: 'nawawi', quote: quoteIn(nawawi.text, say, to, `al-Nawawi ${n}`).quote, volume: 1, pages: nawawi.pages.slice(-1), shamela: nawawi.shamela };
    if (where === 'ibnrajab') {
      const joinedText = chapter.paragraphs.map(p => p.text).join('\n');
      const { at, quote } = quoteIn(joinedText, say, to, `Ibn Rajab ${n}`);
      let offset = 0;
      const pages: number[] = [];
      let shamela = 0;
      let volume = 0;
      for (const p of chapter.paragraphs) {
        const from = offset;
        offset += p.text.length + 1;
        if (from + p.text.length < at || from >= at + quote.length) continue;
        const turns = (p.turns ?? []).filter(turn => from + turn.at <= at + quote.length);
        const before = turns.filter(turn => from + turn.at <= at).pop();
        if (!shamela) { shamela = p.shamela + (before ? before.page - p.page : 0); volume = p.volume; }
        pages.push(before ? before.page : p.page, ...turns.filter(turn => from + turn.at > at).map(turn => turn.page));
      }
      return { by, book: 'ibnrajab', quote, volume, pages: [...new Set(pages)], shamela };
    }
    const record = records.find(r => `${r.book}:${r.number}` === where);
    if (!record) throw new Error(`al-Nawawi ${n}: grade in ${where}, which is not among its records`);
    return { by, book: record.book, number: record.number, quote: quoteIn(record.text, say, to, where).quote, volume: record.volume, pages: record.pages, shamela: record.shamela };
  });
}

function corrected<T extends { text: string; isnadEnd?: number; turns?: { at: number; page: number }[] }>(piece: T, errata: readonly (readonly [wrong: string, right: string, ...rest: string[]])[], where: string): T {
  return errata.reduce((now, [wrong, right]) => {
    const at = now.text.indexOf(wrong);
    if (at < 0 || now.text.includes(wrong, at + 1)) throw new Error(`${where}: erratum «${wrong}» is not there exactly once`);
    const moved = (place: number) => (place > at ? place + right.length - wrong.length : place);
    return {
      ...now, text: now.text.replace(wrong, right),
      ...(now.isnadEnd !== undefined ? { isnadEnd: moved(now.isnadEnd) } : {}),
      ...(now.turns ? { turns: now.turns.map(turn => ({ ...turn, at: moved(turn.at) })) } : {}),
    };
  }, piece);
}

function decided<T extends { book: string; number: number; route?: string; text: string }>(record: T, fixes: TextFix[]): T {
  const own = fixes.filter(fix => fix.book === record.book && fix.n === record.number && (fix.route ? fix.route === record.route : record.text.includes(fix.wrong)));
  return corrected(record, own.map(fix => [fix.wrong, fix.right] as const), `${record.book} ${record.number}`);
}

export function fortyMap() {
  return (JSON.parse(readFileSync('data/hadith/forty-map.json', 'utf8')) as { entries: MapEntry[] }).entries;
}

export function buildForty() {
  const map = fortyMap();
  const nawawi = nawawiEntries(load(BOOKS.nawawi.id));
  if (nawawi.length !== 42) throw new Error(`al-Nawawi: ${nawawi.length} entries, not 42`);
  const bukhari = joined(load(BOOKS.bukhari.id));
  const muslim = joined(load(BOOKS.muslim.id));
  const others = new Map<RecordBook, string>();
  const other = (key: RecordBook) => {
    if (!others.has(key)) others.set(key, joined(load(BOOKS[key].id), BARE_MARKS[key], NUMBERED_LINE));
    return others.get(key)!;
  };
  const fixes = readDecisions().filter((decision): decision is TextFix => decision.decision === 'fix');
  const chapters = ibnRajabChapters(load(BOOKS.ibnrajab.id)).map(chapter => {
    const own = map.find(e => e.n === chapter.n && e.source === 'ibnrajab');
    const [first, ...rest] = chapter.paragraphs;
    return { ...chapter, paragraphs: [corrected(first, own?.errata ?? [], `Ibn Rajab ${chapter.n}`), ...rest] };
  });
  const added = chapters.slice(42).map(chapter => {
    const [first] = chapter.paragraphs;
    return { n: chapter.n, heading: chapter.heading, volume: first.volume, shamela: first.shamela, pages: [first.page, ...(first.turns ?? []).map(turn => turn.page)], text: first.text };
  });
  const entries = [...nawawi, ...added].map(entry => {
    const m = map.find(e => e.n === entry.n);
    if (!m) throw new Error(`al-Nawawi ${entry.n} is not in forty-map.json`);
    const { text } = corrected(entry, m.source ? [] : m.errata ?? [], `al-Nawawi ${entry.n}`);
    const records: BuiltRecord[] = [
      ...(m.bukhari ?? []).map(refOf).map(r => ({ ...decided(numberedRecord('bukhari', bukhari, r.n), fixes), ...(r.partial ? { partial: true } : {}) })),
      ...(m.muslim ?? []).map(refOf).flatMap(r => muslimRoutes(muslim, r.n, r.routes).map(x => ({ ...decided(x, fixes), book: 'muslim' as const, ...(r.partial ? { partial: true } : {}) }))),
      ...(m.others ?? []).map(r => ({
        ...corrected(numberedRecord(r.book, other(r.book), r.n, r.near), r.errata ?? [], `${r.book} ${r.n}`), ...(r.printed ? { pages: r.printed.pages } : {}),
        ...(r.route ? { route: r.route } : {}), ...(r.partial ? { partial: true } : {}), ...(r.from ? { from: r.from } : {}), ...(r.mursal ? { mursal: true } : {}),
      })),
    ];
    for (const r of m.others ?? []) if (r.from && !bareText(records.find(x => x.book === r.book && x.number === r.n)!.text).includes(bareText(r.from))) throw new Error(`${r.book} ${r.n}: «${r.from}» is not in the record`);
    return {
      ...entry,
      text,
      companion: m.companion,
      ...(m.alsoFrom ? { alsoFrom: m.alsoFrom } : {}),
      named: m.named,
      ...(m.partial ? { partial: true } : {}),
      ...(m.note ? { note: m.note } : {}),
      ...(m.source ? { source: m.source } : {}),
      records,
      ...(m.grades ? { grades: gradesOf(entry.n, m.grades, { ...entry, text }, records, chapters[entry.n - 1]) } : {}),
    };
  });
  const books = Object.fromEntries(Object.entries(BOOKS).map(([k, b]) => [k, { shamela: b.id, title: b.title, edition: b.edition, sha256: pinOf(b.id) }]));
  return { books, entries, ibnRajab: chapters };
}

type Built = Omit<ReturnType<typeof buildForty>, 'ibnRajab'>;

function chainIsnad(collector: string, chain: { name: string; mode: string }[]): AppIsnad {
  const graph = {
    nodes: [{ id: 'c', label: collector }, ...chain.map((link, i) => ({ id: `n${i}`, label: link.name }))],
    edges: chain.map((link, i) => ({ from: `n${i}`, to: i ? `n${i - 1}` : 'c', label: link.mode })),
  };
  const { nodes, edges, width, height } = layoutIsnad(graph);
  return { nodes: nodes.map(({ id, label, x, y }) => ({ id, label, x, y })), edges, rows: [], width, height };
}

export function appForty(built: Built): AppForty {
  const { books } = built;
  return {
    books: Object.fromEntries(Object.entries(books).map(([k, b]) => [k, { shamela: b.shamela, title: b.title, edition: b.edition }])) as AppForty['books'],
    entries: built.entries.map((full: Built['entries'][number]) => {
      const entry = { ...full };
      delete entry.note;
      return {
        ...entry,
        records: entry.records.map((record): FortyRecord => {
          const { chain, ...rest } = record as typeof record & { chain?: { name: string; mode: string }[] };
          const drawn = chain && !entry.partial && !rest.partial;
          return { ...(rest as FortyRecord), ...(drawn ? { isnad: chainIsnad(COLLECTOR[record.book], chain) } : {}) };
        }),
      };
    }),
  };
}

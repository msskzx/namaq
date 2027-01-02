import type { QuizSource } from './quiz/sources';
import { sourceById } from './sources';
import { siyarUrl } from './siyarPages';


export interface PageRef {
  volume: number;
  page: string;
  work?: string;
  judgments?: QuizSource[];
}

export const OTHER_WORKS: Record<string, { book: string; author: string; source: string }> = {
  'zad-al-maad': { book: 'زاد المعاد', author: 'ابن القيم', source: 'zad-al-maad' },
  'tabaqat-ibn-sad': { book: 'الطبقات الكبرى', author: 'ابن سعد', source: 'tabaqat-ibn-sad' },
  'sunan-al-tirmidhi': { book: 'سنن الترمذي', author: 'الترمذي', source: 'sunan-tirmidhi' },
};

export const sourcesOf = (refs: PageRef[]) => [...new Set(refs.map((ref) => (ref.work ? OTHER_WORKS[ref.work]?.source ?? ref.work : 'siyar')))];

export interface PersonFact {
  id?: string;
  text: string;
  refs: PageRef[];
  by: string[];
  disputed?: true;
  anonymous?: true;
  lead?: string;
  isnad?: string;
  sentences?: string[];
  value?: number | string;
  sahih?: SahihQuote[];
}

export interface SahihQuote {
  book: 'bukhari' | 'muslim';
  n: number;
  route?: string;
  isnad: string;
  words: string;
  volume: number;
  pages: number[];
  shamela: number;
}

export type TieQuote = Pick<PersonFact, 'text' | 'by' | 'refs' | 'anonymous'>;

export interface PersonLink extends PersonFact {
  quotes?: TieQuote[];
  slug: string;
  name: string;
  inApp: boolean;
  sex?: 'MALE' | 'FEMALE';
  kin?: CousinSide;
}

export type CousinSide = 'amm' | 'amma' | 'khal';

export interface PersonTitle extends PersonFact {
  title: string;
  name: string;
  shared?: true;
}

export interface AppPerson {
  slug: string;
  name: string;
  vowelled?: string;
  sex?: 'MALE' | 'FEMALE';
  entry: { unit: string; number?: string; volume: number; from: string; to: string; toVolume?: number };
  fullName?: PersonFact;
  otherNames?: PersonFact[];
  nameVariants: PersonFact[];
  nasab: string[];
  kunya: PersonFact[];
  laqab: PersonFact[];
  titles: PersonTitle[];
  appearance: PersonFact[];
  virtues: PersonFact[];
  islamAge: PersonFact[];
  died: { year: PersonFact[]; month: PersonFact[]; age: PersonFact[]; place: PersonFact[] };
  parents: PersonLink[];
  children: PersonLink[];
  siblings: PersonLink[];
  spouses: PersonLink[];
  cousins: PersonLink[];
  companionOf: PersonLink[];
  battles: PersonLink[];
  absentFrom: PersonLink[];
  ayat: (PersonFact & { kind: 'REVEALED_ABOUT' | 'ABOUT'; additional?: PersonFact[] })[];
}

export const TITLE_SPEAKER_AUTHOR = 'الذهبي';

export function kunyaName(text: string) {
  return text.replace(/[ً-ْٰـ]/g, '').replace(/(?:^|\s)-([^-]+)-(?=\s|$)/gu, ' $1').replace(/\s+/gu, ' ').trim().replace(/^(?:أبا|أبي|ابا|ابي)(?=\s)/u, 'أبو').replace(/^(?:ذا|ذي)(?=\s)/u, 'ذو');
}


const WOMAN = /^(?:أم|امرأة)\s|\sبنت\s|^(?:عائشة|أسماء|فاطمة|حفصة|زينب|صفية|خديجة|ميمونة|سودة|جويرية|رملة|سمية)(?:\s|$)/u;

declare const SAYER: unique symbol;
export type Sayer = string & { readonly [SAYER]: true };
const said = (text: string) => text as Sayer;
export const SAID_UNNAMED = said('قيل:');
export const PROPHET_SAYS = said('قال النبي ﷺ:');

export function saidBy(fact: PersonFact): Sayer | undefined {
  if (fact.anonymous) return SAID_UNNAMED;
  if (fact.by.length === 0) return undefined;
  const names = fact.by.map(name => (name === PROPHET_NAME ? 'النبي ﷺ' : name.replace(/^(?:أبي|أبا)(?= )/u, 'أبو').replace(/^رجلا(?= )/u, 'رجل')));
  return said(`${WOMAN.test(names[0].replace(/[ً-ْٰـ]/g, '')) ? 'قالت' : 'قال'} ${names.join('، ')}:`);
}

export const speakers = (fact: PersonFact): Sayer | undefined => (fact.anonymous || fact.by.length === 0 ? undefined : said(fact.by.join('، ')));
export const PROPHET_NAME = 'رسول الله ﷺ';

export function virtueGroups(facts: readonly PersonFact[]) {
  const names = facts.flatMap(fact => fact.by);
  const whole = (name: string) => names.filter(other => other.startsWith(`${name} بن `)).sort((a, b) => b.length - a.length)[0] ?? name;
  const groups: { by?: Sayer; items: { fact: PersonFact; at: number }[] }[] = [];
  facts.forEach((fact, at) => {
    const named = { ...fact, by: fact.by.map(whole) };
    const by = saidBy(named);
    const group = groups.find(g => g.by === by) ?? groups[groups.push({ by, items: [] }) - 1];
    group.items.push({ fact: named, at });
  });
  const rank = (by?: Sayer) => (by === undefined ? 0 : by === PROPHET_SAYS ? 1 : by === SAID_UNNAMED ? 3 : 2);
  return groups.map((g, i) => ({ g, i })).sort((a, b) => rank(a.g.by) - rank(b.g.by) || a.i - b.i).map(({ g }) => g);
}

export function onePerHadith<T extends { fact: PersonFact; at: number }>(items: readonly T[]) {
  const kept: (T & { also: number[] })[] = [];
  const sameHadith = (a: PersonFact, b: PersonFact) => !!a.sahih?.[0] && !!b.sahih?.[0] && a.sahih[0].book === b.sahih[0].book && a.sahih[0].n === b.sahih[0].n && a.sahih[0].route === b.sahih[0].route;
  for (const item of items) {
    const same = kept.find(each => sameHadith(each.fact, item.fact));
    if (!same) { kept.push({ ...item, also: [] }); continue; }
    same.also.push(item.at);
    const refs = [...same.fact.refs, ...item.fact.refs];
    same.fact = { ...same.fact, refs: refs.filter((ref, i) => refs.findIndex(other => JSON.stringify(other) === JSON.stringify(ref)) === i) };
  }
  return kept;
}

export type VirtueReport = { at: number; prophet: boolean; versions: PersonFact[] };

const toldOnce = (a: PersonFact, b: PersonFact) => !!a.isnad && !!b.isnad && (a.isnad.startsWith(b.isnad) || b.isnad.startsWith(a.isnad))
  && a.refs.some(ref => b.refs.some(other => other.volume === ref.volume && other.page === ref.page));

export function virtueReports(virtues: readonly PersonFact[]): VirtueReport[] {
  const all = virtueGroups(virtues).flatMap(({ by, items }) => items.map(item => ({ ...item, prophet: by === PROPHET_SAYS })));
  const alone = all.filter(({ fact }) => !fact.sahih).map(({ fact, at, prophet }) => ({ at, prophet, versions: [fact] }));
  const sahih: VirtueReport[] = [];
  for (const { fact, at, prophet } of onePerHadith(all.filter(({ fact }) => fact.sahih))) {
    const told = sahih.find(({ versions }) => toldOnce(versions[0], fact));
    if (told) told.versions.push(fact);
    else sahih.push({ at, prophet, versions: [fact] });
  }
  sahih.sort((a, b) => Number(b.prophet) - Number(a.prophet) || a.at - b.at);
  return [...alone.filter(each => each.prophet), ...sahih, ...alone.filter(each => !each.prophet)];
}

export const unmarked = (text: string) => text.replace(/[\u064B-\u0652\u0670\u0640]/gu, '');

export function namePieces(text: string, names: readonly string[]): { text: string; name: boolean }[] {
  const marks = '[\\u064B-\\u0652\\u0670]*';
  const bare = (name: string) => name.replace(/[\u064B-\u0652\u0670]/gu, '').trim();
  const pattern = (name: string) => [...bare(name)].map(ch => (ch === ' ' ? '\\s+' : ch.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&') + marks)).join('')
    .replace(/^أ\[\\u064B-\\u0652\\u0670\]\*ب\[\\u064B-\\u0652\\u0670\]\*[وايى]/u, `أ${marks}ب${marks}[وايى]`);
  const alts = [...new Set(names.map(bare).filter(name => name.length > 1))].sort((a, b) => b.length - a.length).map(pattern);
  if (!alts.length) return [{ text, name: false }];
  const re = new RegExp(`(?<=(?:^|[^\\p{L}])[وفبلك]?)(?:${alts.join('|')})(?![\\p{L}])`, 'gu');
  const out: { text: string; name: boolean }[] = [];
  let at = 0;
  for (const hit of text.matchAll(re)) {
    if (hit.index! > at) out.push({ text: text.slice(at, hit.index), name: false });
    out.push({ text: hit[0], name: true });
    at = hit.index! + hit[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at), name: false });
  return out;
}

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arabic = (value: string | number) => String(value).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)]);

export function volumeLabel(volume: number) {
  if (volume <= 2) return { book: 'السيرة النبوية', part: volume };
  if (volume === 3) return { book: 'سيرة الخلفاء الراشدين' };
  return { book: 'سير أعلام النبلاء', part: volume - 3 };
}

const ayahOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

type AyahQuote = { facts: AppPerson['ayat']; readings: AppPerson['ayat']; keys: string[] };

export function ayahAccounts(ayat: AppPerson['ayat']) {
  return ayat.flatMap(({ additional, ...first }) =>
    [first, ...(additional ?? []).map(row => ({ ...row, kind: first.kind }))]);
}

export function ayatByQuote(ayat: AppPerson['ayat']): AyahQuote[] {
  const byQuote = new Map<string, AyahQuote>();
  for (const fact of ayahAccounts(ayat)) {
    const quote = `${fact.kind} ${fact.text}`;
    const group = byQuote.get(quote) ?? byQuote.set(quote, { facts: [fact], readings: [], keys: [] }).get(quote)!;
    group.readings.push(fact);
    if (!group.keys.includes(fact.value as string)) group.keys.push(fact.value as string);
  }
  const byKeys = new Map<string, AyahQuote>();
  for (const group of byQuote.values()) {
    group.keys.sort((a, b) => ayahOrder(a) - ayahOrder(b));
    const same = byKeys.get(group.keys.join(' '));
    if (same) {
      same.facts.push(...group.facts);
      same.readings.push(...group.readings);
    } else byKeys.set(group.keys.join(' '), group);
  }
  return [...byKeys.values()].sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
}

export type AyahGroup = { keys: string[]; quotes: AyahQuote[] };

export function ayahGroupSources(group: AyahGroup, label: (keys: string[]) => string): QuizSource[] {
  const claims = Map.groupBy(group.quotes.flatMap(quote => quote.readings), fact => fact.id ?? fact);
  return [...claims.values()].flatMap(rows => {
    const sources = factSources([rows[0]], true);
    const scope = label(group.keys.filter(key => rows.some(row => row.value === key)));
    return sources.map(source => ({ ...source, by: [scope, source.by].filter(Boolean).join('، ') }));
  });
}

export function ayahGroups(ayat: AppPerson['ayat']): AyahGroup[] {
  const groups: AyahGroup[] = [];
  for (const quote of ayatByQuote(ayat)) {
    const meets = groups.filter(group => group.keys.some(key => quote.keys.includes(key)));
    const keys = [...new Set([...meets.flatMap(group => group.keys), ...quote.keys])].sort((a, b) => ayahOrder(a) - ayahOrder(b));
    const merged = { keys, quotes: [...meets.flatMap(group => group.quotes), quote] };
    groups.splice(0, groups.length, ...groups.filter(group => !meets.includes(group)), merged);
  }
  return groups.sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
}

export function factSources(facts: PersonFact[], quotes = false): QuizSource[] {
  if (!quotes) return pageSources(facts.flatMap(fact => fact.refs));
  return facts.flatMap(fact => pageSources(fact.refs, fact.text ? { text: fact.text, by: saidBy(fact) } : undefined));
}

export function pageSources(refs: PageRef[], quote?: { text: string; by?: string }): QuizSource[] {
  const books = new Map<string, { author: string; pages: string[]; url?: string; edition?: string }>();
  for (const ref of refs) {
    const other = ref.work ? OTHER_WORKS[ref.work] : undefined;
    const { book, part } = other ? { book: other.book, part: ref.volume as number | undefined } : volumeLabel(ref.volume);
    const at = part === undefined ? arabic(ref.page) : `${arabic(part)}/${arabic(ref.page)}`;
    const online = sourceById(other?.source ?? 'siyar');
    const entry = books.get(book) ?? { author: other?.author ?? 'الذهبي', pages: [], url: other ? online?.link.url : siyarUrl(ref.volume, parseInt(ref.page)), edition: online?.edition };
    if (!entry.pages.includes(at)) entry.pages.push(at);
    books.set(book, entry);
  }
  const sources: QuizSource[] = [...books].map(([book, { author, pages, url, edition }]) => ({
    book, author, at: pages.join('، '), ...(url && { url }), ...(edition && { edition }),
    ...(quote?.text && { quote: quote.text }), ...(quote?.by && { by: quote.by }),
  }));
  return sources.concat(refs.flatMap(ref => ref.judgments ?? []));
}

export function pageLabel(refs: PageRef[]) {
  const books = new Map<string, string[]>();
  for (const ref of refs) {
    const other = ref.work ? OTHER_WORKS[ref.work] : undefined;
    const { book, part } = other ? { book: other.book, part: ref.volume as number | undefined } : volumeLabel(ref.volume);
    const at = part === undefined ? arabic(ref.page) : `${arabic(part)}/${arabic(ref.page)}`;
    const list = books.get(book) ?? [];
    if (!list.includes(at)) list.push(at);
    books.set(book, list);
  }
  return [...books].map(([book, pages]) => `${book} ${pages.join('، ')}`).join('؛ ');
}

export const inAppOrder = <P extends Pick<AppPerson, 'slug' | 'entry'>>(people: readonly P[]): P[] => people.slice().sort((a, b) =>
  Number(b.slug === 'prophet-muhammad') - Number(a.slug === 'prophet-muhammad') || a.entry.volume - b.entry.volume || Number(a.entry.from) - Number(b.entry.from));

const SAHIH_SOURCE = { bukhari: 'sahih-bukhari', muslim: 'sahih-muslim' } as const;
export function sahihPlace(quote: SahihQuote) {
  const title = sourceById(SAHIH_SOURCE[quote.book])!.title.ar;
  return `${title} (${arabic(quote.n)})`;
}

export const sahihShort = ({ book, n }: SahihQuote) => `${book === 'bukhari' ? 'البخاري' : 'مسلم'} ${arabic(n)}`;

export const sahihLabel = (fact: PersonFact) => `${sahihPlace(fact.sahih![0])}، وذكره غيره`;

export function sahihSources(fact: PersonFact): QuizSource[] {
  return [
    ...(fact.sahih ?? []).map((quote): QuizSource => {
      const source = sourceById(SAHIH_SOURCE[quote.book])!;
      return {
        book: source.title.ar, ...(source.author && { author: source.author.ar }),
        at: `${arabic(quote.n)}${quote.route ? `، ${quote.route}` : ''}، ج ${arabic(quote.volume)}، ص ${quote.pages.map(arabic).join('-')}`,
        url: `${source.link.url}/${quote.shamela}`, edition: source.edition, read: { book: quote.book, n: quote.n },
      };
    }),
    ...pageSources(fact.refs),
  ];
}

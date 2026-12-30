import type { judgmentScope } from '../citationStatements';
import type { RosterPlace } from './roster';
import type { LonLat } from './map';
import { num } from '../quran/arabicNumber';
import { nameSearch } from '../search/names';

type PrintedCitation = { text: string; cite: string; url?: string; isnad?: string };
export type AppCite = PrintedCitation & { judgment?: { scope: keyof typeof judgmentScope; support: PrintedCitation[] } };
export type AppReading = { text: string; refs: AppCite[] };
export type AppCited<T> = { value: T; refs: AppCite[]; others?: AppReading[] };

export type AppPersonLink = { slug: string; name: string; bukhari?: RosterPlace; disputed?: true };

export type AppMoment = {
  title: string;
  isnad?: string;
  quote: string;
  grading: string;
  cite: string;
  url: string;
  people: AppPersonLink[];
};

export type AppBattle = {
  slug: string;
  name: string;
  kind?: AppCited<string>;
  year?: AppCited<number>;
  place?: { name: string; at: LonLat; refs: AppCite[]; quote?: AppCite; tied: boolean };
  counts: { muslims?: AppCited<number>; others?: AppCited<number>; muslimsKilled?: AppCited<number>; othersKilled?: AppCited<number> };
  moments: AppMoment[];
  martyrs: AppPersonLink[];
  present: AppPersonLink[];
  sides?: { beside: AppPersonLink; present: AppPersonLink[] }[];
};

export const KIND_NAMES: Record<string, string> = { GHAZWAH: 'غزوة', SARIYYAH: 'سرية', BATTLE: 'معركة' };

export type AppMomentBattle = Pick<AppBattle, 'slug' | 'name' | 'kind' | 'year' | 'moments'>;

export const sideNames = (battle: Pick<AppBattle, 'kind'>): readonly [string, string] =>
  ['المسلمون', battle.kind?.value === 'معركة' ? 'العدو' : 'المشركون'];

export const courseTitle = (kind?: string): string => ({ 'غزوة': 'مجرى الغزوة', 'سرية': 'مجرى السرية' } as Record<string, string>)[kind ?? ''] ?? 'مجرى المعركة';

export const battleLine = (battle: Pick<AppBattle, 'kind' | 'year'>) =>
  [battle.kind?.value, battle.year && `السنة ${num(battle.year.value)} للهجرة`].filter(Boolean).join(' · ');

export function placeRefs(battle: Pick<AppBattle, 'place'>): AppCite[][] {
  const groups = new Map<string, AppCite[]>();
  for (const ref of battle.place?.refs ?? []) {
    const book = ref.cite.split('، ')[0];
    groups.set(book, [...(groups.get(book) ?? []), ref]);
  }
  return [...groups.values()];
}

type Named = Pick<AppBattle, 'name' | 'place'>;

const KIND_BEFORE_NAME = new RegExp(`^(?:${[...Object.values(KIND_NAMES), 'فتح', 'بعث', 'صلح'].join('|')}) `);
const ALSO_CALLED: Record<string, string[]> = { 'بيت المقدس': ['القدس'] };

export const battleNames = (name: string) => [...new Set([name.replace(KIND_BEFORE_NAME, ''), name])];
export const placeNames = (place?: string) => (place ? [place, ...(ALSO_CALLED[place] ?? [])] : []);

const battlesNamed = nameSearch<Named>(({ name, place }) => [battleNames(name), placeNames(place?.name)]);
const battlesPlaced = nameSearch<Named>(({ place }) => [placeNames(place?.name)]);

export const searchBattles = <B extends Named>(battles: readonly B[], query: string): B[] => (query.trim() ? battlesNamed(battles, query) : []);
export const battlesInPlace = <B extends Named>(battles: readonly B[], query: string): B[] => (query.trim() ? battlesPlaced(battles, query) : []);

export function courseLine(battle: Pick<AppBattle, 'kind' | 'moments'>): string {
  const n = battle.moments.length;
  const scenes = n === 1 ? 'مشهد واحد' : n === 2 ? 'مشهدين' : n <= 10 ? `${num(n)} مشاهد` : `${num(n)} مشهدًا`;
  return `${courseTitle(battle.kind?.value)} في ${scenes}`;
}

export function prophetSaying(quote: string): { lead: string; saying: string; mark: string; rest: string } | undefined {
  const open = quote.indexOf('"');
  const close = open < 0 ? -1 : quote.indexOf('"', open + 1);
  if (close < 0) return undefined;
  const lead = quote.slice(0, open).trim();
  const lastSpeaker = lead.split(/[.؟!]/).pop() ?? '';
  if (!/(النبي|رسول الله)/.test(lastSpeaker) || !lead.endsWith(':')) return undefined;
  const mark = quote.slice(close + 1).match(/^[؟?!.،]+/)?.[0] ?? '';
  return { lead, saying: quote.slice(open + 1, close).trim(), mark, rest: quote.slice(close + 1 + mark.length).trim() };
}

export const UNITS = [1, 10, 50, 100, 500, 1000] as const;
export const unitFor = (most: number, room = 100) => UNITS.find(unit => most / unit <= room) ?? UNITS[UNITS.length - 1];
export const UNIT_WORDS: Record<(typeof UNITS)[number], string> = {
  1: 'رجل', 10: 'عشرة رجال', 50: 'خمسون رجلًا', 100: 'مئة رجل', 500: 'خمسمئة رجل', 1000: 'ألف رجل',
};

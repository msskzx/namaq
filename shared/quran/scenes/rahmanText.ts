import builtFile from '../../data/quran/rahmanHadith.json';
import { passage, type Passage } from '../../bookText';
import { tafsirSadiOf } from '../tafsirSadiData';
import { kirmaniOn, nameRuns, SADI_OPENING, sadiOpening, type BuiltHadith } from './rahman';

const BUILT = builtFile as Record<string, BuiltHadith>;
const TEASER = { from: 'افتتحها', to: 'سعة رحمته' };

export const rahmanMarks = (lit?: string) => (text: string) =>
  nameRuns(text, lit).map(run => ({ text: run.text, ...(run.name ? { mark: 'name' } : run.lit ? { mark: 'lit' } : {}) }));

export const rahmanHadithParts = (id: string) => (BUILT[id]?.pageBreaks.length ?? 0) + 1;

export function rahmanHadithWords(id: string, part = 0): { isnad?: Passage; words: Passage; cutBefore: boolean; cutAfter: boolean; last: boolean } {
  const built = BUILT[id];
  if (!built) throw new Error(`no built hadith ${id}`);
  const edges = [0, ...built.pageBreaks, built.text.length];
  if (part >= edges.length - 1) throw new Error(`hadith ${id} has no part ${part}`);
  const last = part === edges.length - 2;
  return {
    ...(part || !built.isnad ? {} : { isnad: passage(built.book, built.n, built.isnad, true) }),
    words: passage(built.book, built.n, built.text.slice(edges[part], edges[part + 1]).trim(), true),
    cutBefore: built.cutBefore && part === 0,
    cutAfter: built.cutAfter && last,
    last,
  };
}

export function sadiOpeningWords(): { words: Passage; page: number } | null {
  const found = tafsirSadiOf(SADI_OPENING.key);
  return found ? { words: passage('sadi', found.pages[0], sadiOpening(found.text), true), page: found.pages[0] } : null;
}

export const sadiOpeningQuote = (): string | null => {
  const found = tafsirSadiOf(SADI_OPENING.key);
  return found ? sadiOpening(found.text) : null;
};

export function rahmanTeaserWords(): { words: Passage; page: number } | null {
  const found = tafsirSadiOf(SADI_OPENING.key);
  if (!found) return null;
  const opening = sadiOpening(found.text);
  const from = opening.indexOf(TEASER.from);
  const to = opening.indexOf(TEASER.to);
  if (from < 0 || to < 0) throw new Error('al-Sa\'di\'s line under the cover is not in his passage');
  return { words: passage('sadi', found.pages[0], opening.slice(from, to + TEASER.to.length), true), page: found.pages[0] };
}

export const kirmaniLines = (key: string): Passage[] => {
  const { quote, locator } = kirmaniOn(key);
  const lines = quote.split('\n');
  const at = Number(/\d+/.exec(locator)?.[0] ?? 0);
  return lines.map(line => passage('kirmani', at, line, lines.length > 1));
};

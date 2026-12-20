import { readFileSync } from 'node:fs';
import type { SahihHadith, SahihSlug, SahihText } from '../../shared/sahih';
import { reportHadith } from '../../shared/stories/story';
import { SCENE_HADITH_BY_ID } from '../../shared/quran/scenes/rahman';
import { KAHF_HADITH, QURAN_VIRTUES } from '../../shared/homeFeed';

export const LINKED_FILE = 'shared/data/hadith/sahihLinked.json';

export type LinkedSahih = Record<SahihSlug, { stamp: string; hadith: SahihHadith[] }>;

const json = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const isSlug = (book: unknown): book is SahihSlug => book === 'bukhari' || book === 'muslim';

function walk(value: unknown, visit: (node: Record<string, unknown>) => void) {
  if (Array.isArray(value)) value.forEach(each => walk(each, visit));
  else if (value && typeof value === 'object') {
    visit(value as Record<string, unknown>);
    Object.values(value).forEach(each => walk(each, visit));
  }
}

export function linkedNumbers(): Record<SahihSlug, Set<number>> {
  const linked: Record<SahihSlug, Set<number>> = { bukhari: new Set(), muslim: new Set() };
  const add = (book: unknown, n: unknown) => { if (isSlug(book) && typeof n === 'number') linked[book].add(n); };
  walk(json('shared/data/events/stories.json'), node => {
    if (typeof node.url !== 'string') return;
    const hadith = reportHadith({ url: node.url });
    if (hadith) add(hadith.book, hadith.n);
  });
  walk(json('shared/data/tarajim/people.json'), node => {
    if (Array.isArray(node.sahih)) for (const quote of node.sahih as { book?: unknown; n?: unknown }[]) add(quote.book, quote.n);
  });
  walk(json('shared/data/hadith/forty.json'), node => {
    if (Array.isArray(node.records)) for (const record of node.records as { book?: unknown; number?: unknown }[]) add(record.book, record.number);
  });
  for (const hadith of Object.values(SCENE_HADITH_BY_ID)) add(hadith.book, hadith.n);
  add(KAHF_HADITH.book, KAHF_HADITH.n);
  for (const virtue of QURAN_VIRTUES) add(virtue.book, virtue.n);
  return linked;
}

export function linkedSahih(): LinkedSahih {
  const numbers = linkedNumbers();
  const pick = (slug: SahihSlug) => {
    const text = json(`data/hadith/sahih/${slug}.json`) as SahihText;
    const all = text.kitabs.flatMap(file => file.hadith);
    const hadith = all.filter(each => [each.n, ...(each.also ?? [])].some(n => numbers[slug].has(n)));
    const missing = [...numbers[slug]].filter(n => !hadith.some(each => each.n === n || each.also?.includes(n)));
    if (missing.length) throw new Error(`${slug}: the app links to ${missing.join(', ')}, which the book does not hold`);
    return { stamp: text.stamp!, hadith };
  };
  return { bukhari: pick('bukhari'), muslim: pick('muslim') };
}

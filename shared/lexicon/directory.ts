import data from '../data/lexicon/mukhtar';
import { fold } from './entry';
import type { MukhtarDirectory } from './phoneMukhtar';

const foldedAt: string[] = [];

function search(query: string): number[] {
  const typed = fold(query.trim());
  if (!typed) return data.entries.map((_, index) => index);
  const folded = data.entries.map((_, index) => foldedAt[index] ??= fold(data.entries[index][4]));
  const root = typed.replace(/\s/g, '');
  const roots = data.entries.flatMap(([key], index) => (key && fold(key) === root ? [index] : []));
  const taken = new Set(roots);
  const heads = folded.flatMap((text, index) => (!taken.has(index) && text.startsWith(typed) ? [index] : []));
  heads.forEach(index => taken.add(index));
  const rest = folded.flatMap((text, index) => (!taken.has(index) && text.includes(typed) ? [index] : []));
  return [...roots, ...heads, ...rest];
}

const directory: MukhtarDirectory = {
  entry(ordinal) {
    const [heading, from, to, page, raw] = data.entries[ordinal];
    return { ordinal, heading, from, to, page, raw };
  },
  root: root => data.roots[root],
  heading(key) {
    const at = data.entries.findIndex(([heading]) => heading && heading === key);
    return at < 0 ? undefined : at;
  },
  size: () => data.entries.length,
  points: index => data.points[index] ?? [],
  roots: index => Object.entries(data.roots).flatMap(([root, at]) => (at === index ? [root] : [])),
  search,
};

export const mukhtarDirectory = () => directory;

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pinnedJson, readLock } from '../inputs/pinned';
import type { TurathPage } from '../quran/gharib';
import { headingsOf, pointsAt, readMukhtar } from './mukhtar';
import { readMaqayis } from './maqayis';
import type { MaqayisData } from '../../shared/lexicon/maqayis';
import type { MukhtarData } from '../../shared/lexicon/mukhtar';

type Lemmas = readonly (readonly (string | number)[])[];

function index(entries: MaqayisData['entries'] | MukhtarData['entries'], lemmas: Lemmas, aliases: Record<string, { id: number; word: string }> = {}) {
  const headings = new Map<string, number[]>();
  entries.forEach(([key], at) => { if (key) headings.set(key, [...(headings.get(key) ?? []), at]); });
  const roots: Record<string, number> = {};
  const none: string[] = [];
  const several: string[] = [];
  for (const root of [...new Set(lemmas.map(lemma => String(lemma[2])).filter(Boolean))].sort()) {
    const alias = aliases[root];
    const fits = alias ? entries.flatMap(([, , , id, text], at) => (id === alias.id && text.includes(alias.word) ? [at] : [])) : headingsOf(root, headings);
    if (alias && fits.length !== 1) throw new Error(`aliases.json ${root}: page ${alias.id} has no entry with ${alias.word}`);
    if (fits.length === 1) roots[root] = fits[0];
    else (fits.length ? several : none).push(root);
  }
  return { roots, headings, none, several };
}

export function maqayisDictionary(lemmas: Lemmas) {
  const input = 'turath-21710';
  const entries = readMaqayis(pinnedJson<{ pages: TurathPage[] }>(input).pages);
  const { roots, ...counts } = index(entries, lemmas);
  const data: MaqayisData = { source: { book: 21710, sha: readLock()[input].sha256 }, entries, roots };
  return { data, roots, ...counts };
}

export function mukhtarDictionary(lemmas: Lemmas) {
  const input = 'turath-23193';
  const aliases = JSON.parse(readFileSync(join(__dirname, 'aliases.json'), 'utf8'));
  const entries = readMukhtar(pinnedJson<{ pages: TurathPage[] }>(input).pages);
  const { roots, headings, ...counts } = index(entries, lemmas, aliases);
  const points: Record<number, number[]> = {};
  entries.forEach(([key, , , , text], at) => { const to = key ? [] : pointsAt(text, headings); if (to.length) points[at] = to; });
  const data: MukhtarData = { source: { book: 23193, sha: readLock()[input].sha256 }, entries, roots, points };
  return { data, roots, headings, ...counts };
}

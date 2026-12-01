import { readFileSync, writeFileSync } from 'node:fs';
import { pinnedJson } from '../inputs/pinned';

import type { SahihSlug, SahihText } from '../../shared/sahih';

interface Witness { hadithnumber: number; arabicnumber?: string | number; text: string }

export function witness(slug: SahihSlug): Witness[] {
  return pinnedJson<{ hadiths: Witness[] }>(`hadith-api-ara-${slug}`).hadiths;
}

export const words = (text: string) => text
  .replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^ء-ي ]/g, ' ').split(/\s+/).filter(Boolean);
const runs = (text: string) => {
  const w = words(text);
  return new Set(w.slice(0, Math.max(0, w.length - 3)).map((_, i) => w.slice(i, i + 4).join(' ')));
};

export function lookup(entries: { n: number; text: string }[]) {
  const index = new Map<string, number[]>();
  entries.forEach((entry, i) => { for (const run of runs(entry.text)) index.set(run, [...(index.get(run) ?? []), i]); });
  return (text: string) => {
    const mine = runs(text);
    const hits = new Map<number, number>();
    for (const run of mine) for (const i of new Set(index.get(run) ?? [])) hits.set(i, (hits.get(i) ?? 0) + 1);
    const top = Math.max(0, ...hits.values());
    const ns = [...hits].filter(([, count]) => count >= top * 0.97).map(([i]) => entries[i].n);
    const closest = [...hits].find(([, count]) => count === top)?.[0];
    return { ns, share: mine.size ? top / mine.size : 0, closest: closest === undefined ? undefined : entries[closest] };
  };
}

export function witnessEntries(slug: SahihSlug) {
  return witness(slug).flatMap(w => {
    const n = Math.floor(Number(slug === 'bukhari' ? w.hadithnumber : w.arabicnumber));
    return Number.isFinite(n) && n > 0 && w.text ? [{ n, text: w.text }] : [];
  });
}

function check(slug: SahihSlug) {
  const files = (JSON.parse(readFileSync(`data/hadith/sahih/${slug}.json`, 'utf8')) as SahihText).kitabs;
  const best = lookup(witnessEntries(slug));
  const wrong: string[] = [];
  let checked = 0;
  for (const file of files) for (const hadith of file.hadith) for (const route of hadith.routes) {
    const { ns, share } = best(route.text);
    if (share < 0.5) continue;
    checked++;
    const mine = [hadith.n, ...(hadith.also ?? [])];
    if (!ns.some(n => mine.includes(n))) wrong.push(`${slug} ${hadith.n}${route.route ? ` («${route.route}», Shamela page ${route.shamela})` : ` (Shamela page ${route.shamela})`}: the witness has it as ${[...new Set(ns)].join(' or ')} (${Math.round(share * 100)}% shared)`);
  }
  console.log(`${slug}: ${checked} texts matched, ${wrong.length} disagree`);
  return wrong;
}

if (process.argv[1]?.endsWith('checkSahihayn.ts')) {
  const wrong = [...check('bukhari'), ...check('muslim')];
  const knownPath = 'data/hadith/sahihayn-check-known.json';
  if (process.env.UPDATE_KNOWN) writeFileSync(knownPath, `${JSON.stringify(wrong, null, 1)}\n`);
  const known = new Set(JSON.parse(readFileSync(knownPath, 'utf8')) as string[]);
  const fresh = wrong.filter(line => !known.has(line));
  console.log(`${known.size} known disagreements to settle from the print; ${fresh.length} new`);
  if (fresh.length) {
    console.log(fresh.join('\n'));
    process.exit(1);
  }
}

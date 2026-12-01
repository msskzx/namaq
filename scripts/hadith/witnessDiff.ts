import { readFileSync, writeFileSync } from 'node:fs';
import type { SahihSlug, SahihText } from '../../shared/sahih';
import { wordHunks } from '../text/wordDiff';
import { lookup, witnessEntries, words } from './checkSahihayn';

// see docs/plans/data-pipeline/plan.md

const OUT = process.argv[2] ?? '.cache/hadith-witness-diff.json';
const spelled = (text: string) => words(text
  .replace(/\[[^\]]*[٠-٩0-9][^\]]*\]/g, ' ')
  .replace(/ﷺ/g, ' صلى الله عليه وسلم ')
  .replace(/﷽/g, ' بسم الله الرحمن الرحيم '))
  .map(word => word.replace(/[ؤئ]/g, 'ء').replace(/^ابن$/, 'بن'));

interface Difference { n: number; route?: string; witness: number; shared: number; differs: [ours: string, theirs: string][] }

function diff(slug: SahihSlug) {
  const best = lookup(witnessEntries(slug));
  const book = JSON.parse(readFileSync(`data/hadith/sahih/${slug}.json`, 'utf8')) as SahihText;
  const found: Difference[] = [];
  let compared = 0;
  const unmatched: string[] = [];
  for (const file of book.kitabs) for (const hadith of file.hadith) for (const route of hadith.routes) {
    const { share, near } = best(route.text);
    const numbers = [hadith.n, ...(hadith.also ?? [])];
    const closest = near.find(entry => numbers.includes(entry.n)) ?? near[0];
    if (!closest || share < 0.5) { unmatched.push(`${hadith.n}${route.route ? `/${route.route}` : ''}`); continue; }
    compared++;
    const differs = wordHunks(spelled(route.text), spelled(closest.text)).map(hunk => [hunk.ours.join(' '), hunk.theirs.join(' ')] as [string, string]);
    if (differs.length) found.push({ n: hadith.n, ...(route.route ? { route: route.route } : {}), witness: closest.n, shared: Math.round(share * 100), differs });
  }
  console.log(`${slug}: ${compared} routes compared, ${unmatched.length} without a close witness text; ${found.reduce((sum, each) => sum + each.differs.length, 0)} differences in ${found.length} routes`);
  return { found, unmatched };
}

const lines = (found: Difference[]) => found.map(each => `  ${JSON.stringify(each)}`).join(',\n');
const books = { bukhari: diff('bukhari'), muslim: diff('muslim') };
writeFileSync(OUT, `{\n${Object.entries(books).map(([slug, { found, unmatched }]) => ` "${slug}": {\n  "notCompared": ${JSON.stringify(unmatched)},\n  "differences": [\n${lines(found)}\n  ]\n }`).join(',\n')}\n}\n`);

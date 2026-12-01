import { readFileSync, writeFileSync } from 'node:fs';
import type { SahihSlug, SahihText } from '../../shared/sahih';
import { wordHunks } from '../text/wordDiff';
import { lookup, witnessEntries, words } from './checkSahihayn';

// see docs/plans/data-pipeline/plan.md

const OUT = 'data/hadith/witness-diff.json';
const spelled = (text: string) => words(text.replace(/ﷺ/g, ' صلى الله عليه وسلم '));

interface Difference { n: number; route?: string; witness: number; shared: number; differs: [ours: string, theirs: string][] }

function diff(slug: SahihSlug) {
  const best = lookup(witnessEntries(slug));
  const book = JSON.parse(readFileSync(`data/hadith/sahih/${slug}.json`, 'utf8')) as SahihText;
  const found: Difference[] = [];
  let compared = 0, unmatched = 0;
  for (const file of book.kitabs) for (const hadith of file.hadith) for (const route of hadith.routes) {
    const { share, closest } = best(route.text);
    if (!closest || share < 0.5) { unmatched++; continue; }
    compared++;
    const differs = wordHunks(spelled(route.text), spelled(closest.text)).map(hunk => [hunk.ours.join(' '), hunk.theirs.join(' ')] as [string, string]);
    if (differs.length) found.push({ n: hadith.n, ...(route.route ? { route: route.route } : {}), witness: closest.n, shared: Math.round(share * 100), differs });
  }
  console.log(`${slug}: ${compared} routes compared, ${unmatched} without a close witness text; ${found.reduce((sum, each) => sum + each.differs.length, 0)} differences in ${found.length} routes`);
  return found;
}

const lines = (found: Difference[]) => found.map(each => `  ${JSON.stringify(each)}`).join(',\n');
writeFileSync(OUT, `{\n "bukhari": [\n${lines(diff('bukhari'))}\n ],\n "muslim": [\n${lines(diff('muslim'))}\n ]\n}\n`);

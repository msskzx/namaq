import { readFileSync, writeFileSync } from 'node:fs';
import type { SahihSlug, SahihText } from '../../shared/sahih';
import { wordHunks } from '../text/wordDiff';
import { lookup, witnessEntries, words } from './checkSahihayn';
import { type KeptDifference, readDecisions } from './decisions';

// see docs/plans/data-pipeline/plan.md

const OUT = process.argv[2] ?? '.cache/hadith-witness-diff.json';
const spelled = (text: string) => words(text
  .replace(/\[[^\]]*[٠-٩0-9][^\]]*\]/g, ' ')
  .replace(/ﷺ/g, ' صلى الله عليه وسلم ')
  .replace(/﷽/g, ' بسم الله الرحمن الرحيم '))
  .map(word => word.replace(/[ؤئ]/g, 'ء').replace(/^ابن$/, 'بن'));

interface Difference { n: number; route?: string; witness: number; shared: number; differs: [ours: string, theirs: string][] }

const kept = readDecisions().filter((decision): decision is KeptDifference => decision.decision === 'kept');
const keyOf = (n: number, route: string | undefined, against: number, ours: string, theirs: string) => `${n}/${route ?? ''} ${against} ${ours}|${theirs}`;

function diff(slug: SahihSlug) {
  const best = lookup(witnessEntries(slug));
  const book = JSON.parse(readFileSync(`data/hadith/sahih/${slug}.json`, 'utf8')) as SahihText;
  const decided = new Map<string, KeptDifference>();
  for (const each of kept.filter(record => record.book === slug)) {
    const key = keyOf(each.n, each.route, each.against, spelled(each.ours).join(' '), spelled(each.theirs).join(' '));
    if (decided.has(key)) throw new Error(`${slug} ${key}: two kept records name the same difference once folded`);
    decided.set(key, each);
  }
  const used = new Set<KeptDifference>();
  const found: Difference[] = [];
  let compared = 0, keptDifferences = 0;
  const unmatched: string[] = [];
  for (const file of book.kitabs) for (const hadith of file.hadith) for (const route of hadith.routes) {
    const { share, near } = best(route.text);
    const numbers = [hadith.n, ...(hadith.also ?? [])];
    const closest = near.find(entry => numbers.includes(entry.n)) ?? near[0];
    if (!closest || share < 0.5) { unmatched.push(`${hadith.n}${route.route ? `/${route.route}` : ''}`); continue; }
    compared++;
    const pairs = wordHunks(spelled(route.text), spelled(closest.text)).map(hunk => [hunk.ours.join(' '), hunk.theirs.join(' ')] as [string, string]);
    const keys = pairs.map(([ours, theirs]) => keyOf(hadith.n, route.route, closest.n, ours, theirs));
    const times = new Map<string, number>();
    for (const key of keys) times.set(key, (times.get(key) ?? 0) + 1);
    const differs = pairs.filter((_, i) => {
      const key = keys[i];
      const decision = decided.get(key);
      if (!decision || decision.times !== times.get(key)) return true;
      used.add(decision);
      keptDifferences++;
      return false;
    });
    if (differs.length) found.push({ n: hadith.n, ...(route.route ? { route: route.route } : {}), witness: closest.n, shared: Math.round(share * 100), differs });
  }
  const stale = [...decided.values()].filter(each => !used.has(each)).map(each => `${each.n}${each.route ? `/${each.route}` : ''} against ${each.against}, ${each.times}×: «${each.ours}» | «${each.theirs}»`);
  console.log(`${slug}: ${compared} routes compared, ${unmatched.length} without a close witness text; ${found.reduce((sum, each) => sum + each.differs.length, 0)} undecided differences in ${found.length} routes; ${keptDifferences} differences kept by ${used.size} decisions`);
  if (stale.length) console.log(`${slug}: kept decisions that match no difference any more:\n${stale.join('\n')}`);
  return { found, unmatched };
}

const lines = (found: Difference[]) => found.map(each => `  ${JSON.stringify(each)}`).join(',\n');
const books = { bukhari: diff('bukhari'), muslim: diff('muslim') };
writeFileSync(OUT, `{\n${Object.entries(books).map(([slug, { found, unmatched }]) => ` "${slug}": {\n  "notCompared": ${JSON.stringify(unmatched)},\n  "differences": [\n${lines(found)}\n  ]\n }`).join(',\n')}\n}\n`);

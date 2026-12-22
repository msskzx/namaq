import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from './fixtures';
import { CARD_CAP_SHARE } from '../../shared/homeFeed';
import { CRAWLED, broken, crawlScreen, itemNames } from '../featureCrawl.mjs';
import { LONG_PLAIN_CARDS, tallCards } from '../longCards.mjs';

// The two rules of docs/feature-map.md that only the running app can show: every screen is opened with its sample, every
// name of a person, battle or story on it is found and tapped. Breaks known today are in featureCrawl.baseline.json, which
// only shrinks: a fixed break leaves it (UPDATE_BASELINE=1 E2E_ONLY=app npm run test:ui -- featureCrawl), a new one never
// goes in.
const BASELINE = path.join(__dirname, '../featureCrawl.baseline.json');
const known: Record<string, string[]> = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
const names = itemNames(path.join(__dirname, '../..'));

test.describe.configure({ timeout: 180_000, mode: process.env.UPDATE_BASELINE ? 'serial' : 'parallel' });

test('the list of known breaks names only screens the walk visits', () => {
  const visited = CRAWLED.map(screen => `${screen.name}: `);
  expect(Object.values(known).flat().filter(line => !visited.some(start => line.startsWith(start)))).toEqual([]);
  expect([...LONG_PLAIN_CARDS.keys()].filter(name => !CRAWLED.some(screen => screen.name === name))).toEqual([]);
});

for (const screen of CRAWLED) {
  test(`names open their pages and cards stop at the cap on ${screen.name}`, async ({ page }) => {
    const cap = Math.round(page.viewportSize()!.height * CARD_CAP_SHARE);
    const tall = new Map<string, boolean>();
    const look = async () => { for (const { words, plain } of await tallCards(page, cap)) tall.set(words, plain); };
    const found: Record<string, string[]> = broken(screen.name, await crawlScreen(page, screen, { names, look }));
    const mine = (line: string) => line.startsWith(`${screen.name}: `);
    if (process.env.UPDATE_BASELINE) {
      const now: Record<string, string[]> = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
      for (const rule of Object.keys(found)) now[rule] = [...(now[rule] ?? []).filter(line => !mine(line) || found[rule].includes(line))].sort();
      fs.writeFileSync(BASELINE, `${JSON.stringify(now, null, 1)}\n`);
      return;
    }
    const listed = LONG_PLAIN_CARDS.has(screen.name);
    expect([...tall].filter(([, plain]) => !(plain && listed)).map(([words]) => words),
      'taller than the card cap: give the card its «افتح», or say in `uncapped` why it is drawn whole (mobile/src/ui/README.md, `CardWithRow`)').toEqual([]);
    if (listed) expect([...tall.values()], 'no plain card is long here any more, so remove the screen from e2e/longCards.mjs').toContain(true);
    for (const [rule, list] of Object.entries(found)) {
      const allowed = new Set((known[rule] ?? []).filter(mine));
      expect(list.filter(line => !allowed.has(line)), `${rule}: broken here and not in e2e/featureCrawl.baseline.json, fix it`).toEqual([]);
      expect([...allowed].filter(line => !list.includes(line)), `${rule}: fixed, so remove it from e2e/featureCrawl.baseline.json`).toEqual([]);
    }
  });
}

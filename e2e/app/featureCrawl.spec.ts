import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from './fixtures';
import { CRAWLED, broken, crawlScreen, itemNames } from '../featureCrawl.mjs';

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
});

for (const screen of CRAWLED) {
  test(`names open their pages on ${screen.name}`, async ({ page }) => {
    const found: Record<string, string[]> = broken(screen.name, await crawlScreen(page, screen, { names }));
    const mine = (line: string) => line.startsWith(`${screen.name}: `);
    if (process.env.UPDATE_BASELINE) {
      const now: Record<string, string[]> = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
      for (const rule of Object.keys(found)) now[rule] = [...(now[rule] ?? []).filter(line => !mine(line) || found[rule].includes(line))].sort();
      fs.writeFileSync(BASELINE, `${JSON.stringify(now, null, 1)}\n`);
      return;
    }
    for (const [rule, list] of Object.entries(found)) {
      const allowed = new Set((known[rule] ?? []).filter(mine));
      expect(list.filter(line => !allowed.has(line)), `${rule}: broken here and not in e2e/featureCrawl.baseline.json, fix it`).toEqual([]);
      expect([...allowed].filter(line => !list.includes(line)), `${rule}: fixed, so remove it from e2e/featureCrawl.baseline.json`).toEqual([]);
    }
  });
}

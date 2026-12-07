import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { mapData } from './featureMapPages.mjs';
import { brokenRules } from './featureRules.mjs';

const BASELINE = path.join(__dirname, 'featureRules.baseline.json');
const rules: Record<string, string[]> = brokenRules(mapData());
const broken = Object.fromEntries(Object.entries(rules).map(([rule, list]) => [rule, [...new Set(list)].sort()]));
let known: Record<string, string[]> = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
if (process.env.UPDATE_BASELINE) {
  const shrunk = Object.fromEntries(Object.entries(broken).map(([rule, list]) => [rule, list.filter(item => (known[rule] ?? []).includes(item))]));
  fs.writeFileSync(BASELINE, `${JSON.stringify(shrunk, null, 1)}\n`);
  known = shrunk;
}

describe('the rules of the feature map', () => {
  for (const [rule, list] of Object.entries(broken)) {
    it(rule, () => {
      const allowed = new Set(known[rule] ?? []);
      expect(list.filter(item => !allowed.has(item)), 'Broken here and not in e2e/featureRules.baseline.json: fix the link').toEqual([]);
      expect([...allowed].filter(item => !list.includes(item)), 'Fixed: remove from e2e/featureRules.baseline.json (UPDATE_BASELINE=1 npx vitest run featureRules)').toEqual([]);
    });
  }
});

describe('a page of one thing opens through its helper', () => {
  const ONE_WAY = 'A page of one thing opens through its one helper in lib/ways.ts (openPerson, openBattle, openStory, openSahih, openAyahPage, openProphetStory)';
  const person = { name: 'الترجمة' };
  const broke = (routes: { file: string; route: string; target: { name: string } | null }[]) =>
    brokenRules({ links: [], sheets: [], shared: () => false, uses: () => false, unresolved: [], routes })[ONE_WAY];

  it('holds for its route written in lib/ways.ts and for routes of other pages', () => {
    expect(broke([{ file: 'lib/ways.ts', route: '/person', target: person }, { file: 'screens/a.tsx', route: '/people', target: { name: 'كل التراجم' } }])).toEqual([]);
  });

  it('breaks where the route is written anywhere else', () => {
    expect(broke([{ file: 'screens/a.tsx', route: '/person', target: person }])).toEqual(['الترجمة: screens/a.tsx']);
  });
});

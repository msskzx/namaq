import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(__dirname, '..');
const read = (path: string) => readFileSync(join(SRC, path), 'utf8');
const files = (dir: string): string[] => readdirSync(join(SRC, dir)).flatMap(name => {
  const path = join(dir, name);
  return statSync(join(SRC, path)).isDirectory() ? files(path) : /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
});

const VIEWS = [
  { feature: 'tafsir', view: 'TafsirPassage', sheet: 'components/AyahPreviewSheet.tsx' },
  { feature: 'readings', view: 'QiraatPlace', sheet: 'components/AyahPreviewSheet.tsx' },
  { feature: 'compare', view: 'CompareBody', sheet: 'components/AyahPreviewSheet.tsx' },
  { feature: 'word meanings', view: 'WordMeanings', sheet: 'components/GharibSheet.tsx' },
  { feature: "i'rab", view: 'IrabBody', sheet: 'components/IrabSheet.tsx' },
  { feature: 'balagha', view: 'BalaghaBody', sheet: 'components/BalaghaSheet.tsx' },
];

const BOOK_TEXT = ['tafsirRuns', 'kashshafRuns', 'BookRuns', 'QuranWords', 'withoutOpeningQuote'];

describe("an ayah page section is its feature's own view (owner, 2026-11-30)", () => {
  const page = read('screens/ayah.tsx');

  it('draws each feature with the same view its sheet draws', () => {
    for (const { feature, view, sheet } of VIEWS) {
      expect(page, `${feature} on the ayah page`).toMatch(new RegExp(`<${view}\\b`));
      expect(read(sheet), `${feature} in its sheet`).toMatch(new RegExp(`<${view}\\b`));
    }
  });

  it('draws no book text of its own', () => {
    for (const name of BOOK_TEXT) expect(page, name).not.toMatch(new RegExp(`\\b${name}\\b`));
  });

  it("decides an ayah's sections in one place, reading every book of a kind", () => {
    const callers = files('.').filter(path => /\bayahSections\(/.test(read(path))).map(path => relative('.', path));
    expect(callers.sort()).toEqual(['lib/ayahFeatures.ts', 'lib/ayahPage.ts']);
  });
});

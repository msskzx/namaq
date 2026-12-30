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
  { feature: "i'rab", view: 'IrabBody', sheet: 'components/AyahSheet.tsx' },
  { feature: 'balagha', view: 'BalaghaBody', sheet: 'components/AyahSheet.tsx' },
  { feature: 'openings', view: 'OpeningRows', sheet: 'components/OpeningCard.tsx' },
  { feature: 'oaths', view: 'OathWords', sheet: 'components/OathCard.tsx' },
  { feature: 'prophet stories', view: 'Explained', sheet: 'components/prophets/SceneText.tsx' },
  { feature: 'sira', view: 'SiraBody', sheet: 'components/HomeFeed.tsx' },
];

const BOOK_TEXT = ['tafsirRuns', 'kashshafRuns', 'BookRuns', 'QuranWords', 'withoutOpeningQuote'];

describe("an ayah page section is its feature's own view (owner, 2026-11-30)", () => {
  const page = read('screens/ayah.tsx');

  it('draws each feature with the same view its sheet draws', () => {
    for (const { feature, view, sheet } of VIEWS) {
      expect(page, `${feature} on the ayah page`).toMatch(new RegExp(`<${view}\\b`));
      expect(read(sheet), `${feature} in its own place`).toMatch(new RegExp(`<${view}\\b`));
    }
  });

  it('draws no book text of its own, nor do the Home feed\'s ayah cards and the quiz\'s tafsir hint', () => {
    const own = (path: string, name: string) => read(path).match(new RegExp(`function ${name}\\b[\\s\\S]*?\\n}\\)?;?\\n`))![0];
    const views = { page, feed: own('components/HomeFeed.tsx', 'AyahNotePost'), quiz: own('components/QuizLook.tsx', 'TafsirLook') };
    for (const [where, text] of Object.entries(views)) for (const name of BOOK_TEXT) expect(text, `${name} in the ${where}`).not.toMatch(new RegExp(`\\b${name}\\b`));
    for (const view of ['TafsirPassage', 'IrabBody', 'BalaghaBody']) expect(views.feed, view).toMatch(new RegExp(`<${view}\\b`));
    expect(views.quiz).toMatch(/<TafsirPassage\b/);
  });

  it("decides an ayah's sections in one place, reading every book of a kind", () => {
    const callers = files('.').filter(path => /\bayahSections\(/.test(read(path))).map(path => relative('.', path));
    expect(callers.sort()).toEqual(['lib/ayahFeatures.ts', 'lib/ayahPage.ts']);
  });
});

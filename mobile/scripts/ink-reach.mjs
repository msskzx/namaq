import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fontsFingerprint, INK_FONTS } from './inkFonts.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');

const repo = new URL('../../', import.meta.url).pathname;
const ARABIC_WORD = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]+/g;
const TEXT_FILE = /\.(ts|tsx|json)$/;
const MEASURE_SIZE = 1000;

function* filesUnder(dir) {
  if (statSync(dir).isFile()) { yield dir; return; }
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* filesUnder(path);
    else if (TEXT_FILE.test(name)) yield path;
  }
}

function wordsOf(roots, keep) {
  const words = new Set();
  for (const root of roots) for (const file of filesUnder(join(repo, root))) for (const word of readFileSync(file, 'utf8').match(ARABIC_WORD) ?? []) if (keep(word)) words.add(word);
  return [...words];
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const reach = {};
  for (const font of INK_FONTS) {
    const words = wordsOf(font.corpus, word => !font.skip || !font.skip.test(word));
    const bytes = [...readFileSync(join(repo, font.file))];
    reach[font.role] = await page.evaluate(async ({ bytes, words, size }) => {
      const face = new FontFace('measured', new Uint8Array(bytes));
      await face.load();
      document.fonts.add(face);
      const context = document.createElement('canvas').getContext('2d');
      context.font = `${size}px measured`;
      const line = context.measureText('');
      context.direction = 'rtl';
      context.textAlign = 'right';
      let above = 0;
      let below = 0;
      let right = 0;
      let left = 0;
      for (const word of words) {
        const ink = context.measureText(word);
        above = Math.max(above, ink.actualBoundingBoxAscent);
        below = Math.max(below, ink.actualBoundingBoxDescent);
        right = Math.max(right, ink.actualBoundingBoxRight);
        left = Math.max(left, ink.actualBoundingBoxLeft - ink.width);
      }
      document.fonts.delete(face);
      return { ascent: line.fontBoundingBoxAscent / size, descent: line.fontBoundingBoxDescent / size, above: Math.ceil(above) / size, below: Math.ceil(below) / size, right: Math.ceil(right) / size, left: Math.ceil(left) / size, words: words.length };
    }, { bytes, words, size: MEASURE_SIZE });
    console.log(font.family, reach[font.role]);
  }
  const lines = Object.entries(reach).map(([role, { words, ...sides }]) => `  ${role}: ${JSON.stringify(sides).replaceAll('"', '').replaceAll(':', ': ').replaceAll(',', ', ').replace('{', '{ ').replace('}', ' }')},`);
  writeFileSync(new URL('../src/lib/inkReach.ts', import.meta.url), `export const INK_FONTS_FINGERPRINT = '${fontsFingerprint()}';\n\nexport const INK_REACH = {\n${lines.join('\n')}\n} as const;\n`);
} finally {
  await browser.close();
}

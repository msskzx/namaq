import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '../../mobile/src/components');
const FILES = ['UmarScene.tsx', ...readdirSync(join(ROOT, 'umar')).filter(name => name.endsWith('.tsx')).map(name => `umar/${name}`)];
const RED_FILL = /backgroundColor: UMAR_ART\.red/;

const redFills = () => FILES.flatMap(file => {
  const lines = readFileSync(join(ROOT, file), 'utf8').split('\n');
  return lines.flatMap((line, i) => {
    if (!RED_FILL.test(line)) return [];
    const owner = lines.slice(0, i + 1).reverse().find(above => /^(export )?function \w+/.test(above));
    return [owner?.match(/function (\w+)/)?.[1] ?? file];
  });
});

const body = (name: string) => {
  const text = readFileSync(join(ROOT, 'UmarScene.tsx'), 'utf8');
  const start = text.indexOf(`function ${name}(`);
  return text.slice(start, text.indexOf('\n}\n', start));
};

describe('the Umar scene has one red line, always shown (owner 2026-12-17)', () => {
  it('draws red lines only in Mark, plus the rule on the cover card', () => {
    expect(redFills().sort()).toEqual(['Mark', 'UmarCover']);
  });

  it('never fades or folds Mark away', () => {
    const mark = body('Mark');
    expect(mark).not.toMatch(/opacity/);
    expect(mark).toMatch(/width: Math\.max\(2,/);
    expect(mark).toMatch(/height: Math\.max\(2,/);
  });
});

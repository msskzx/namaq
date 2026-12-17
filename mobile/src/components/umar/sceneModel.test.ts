import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { LaterBoxes } from './laterModel';
import type { Box } from './model';
import { frameOf, LINE, markAt, PAGE_KEYS, settleOf, type MarkInput } from './sceneModel';

const value = <T,>(v: T) => ({ get: () => v }) as unknown as import('react-native-reanimated').SharedValue<T>;
const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });

const placed = (W: number, H: number): MarkInput => {
  const word = (y: number) => box(W * 0.4, y, W * 0.2, 40);
  const later = {
    pieces: value([word(H * 0.12), word(H * 0.4), word(H * 0.6)]), kRow: value(0), labels: value([60, 60, 60]),
    amir: value(word(H * 0.45)), zuhri: value(word(H * 0.7)), titles: value([word(H * 0.1), word(H * 0.1), word(H * 0.1)]),
    titleH: value(80), ten: value(box(-W * 0.3, 10, 50, 40)), rows: value([W * 0.7, W * 0.6, W * 0.7, W * 0.4]),
    ashara: value(word(H * 0.55)), mahbub: value(word(H * 0.65)), mahbubTop: value(H * 0.3), mahbubBelow: value(H * 0.25),
  } as unknown as LaterBoxes;
  return { kunyaW: W * 0.4, adawi: W * 0.3, sahib: word(H * 0.12), umar: word(H * 0.3), later };
};

const MODES = [
  { name: 'film', f: frameOf(405, 720, true, 0, 0, false) },
  { name: 'app', f: frameOf(393, 852, false, 59, 34, false) },
];

const times = (from: number, to: number, keys: number[]) => {
  const out: number[] = [];
  for (let t = from; t <= to; t += 0.05) out.push(t);
  for (const key of keys) for (let d = -0.2; d <= 1.2; d += 0.01) out.push(key + d);
  return out.filter(t => t >= from && t <= to);
};

describe('the Umar scene has one red line that only moves (owner 2026-12-17)', () => {
  for (const { name, f } of MODES) {
    const input = placed(f.W, f.H);
    const pageChanges = PAGE_KEYS.map(key => f.when[key]);

    const start = f.when[settleOf(0)];

    it(`${name}: the line is not there before the spine starts under «عُمَرُ»`, () => {
      expect(markAt(f, start - 0.01, input).shown).toBe(false);
    });

    it(`${name}: from the spine's start to the end the line is shown, never thinner than its weight, and stays on the page, page changes sampled densely`, () => {
      for (const t of times(start, f.end, pageChanges)) {
        const m = markAt(f, t, input);
        expect(m.shown, `t=${t}`).toBe(true);
        expect(Math.min(m.w, m.h), `t=${t}`).toBeGreaterThanOrEqual(LINE);
        expect(m.x, `t=${t}`).toBeGreaterThanOrEqual(0);
        expect(m.x + m.w, `t=${t}`).toBeLessThanOrEqual(f.W);
        expect(m.y, `t=${t}`).toBeGreaterThanOrEqual(0);
        expect(m.y + m.h, `t=${t}`).toBeLessThanOrEqual(f.H);
      }
    });
  }

  const SCENE = join(__dirname, '..', 'UmarScene.tsx');
  const sources = [SCENE, ...readdirSync(__dirname).filter(file => /\.tsx?$/.test(file) && !file.endsWith('.test.ts')).map(file => join(__dirname, file)),
    ...readdirSync(join(__dirname, '../../../../shared/scenes')).filter(file => file.startsWith('umar')).map(file => join(__dirname, '../../../../shared/scenes', file))];
  const NOT_TEXT = /(backgroundColor|borderColor|borderBottomColor|borderTopColor|stroke|fill)\s*[:=]\s*[^,}]*UMAR_ART\.red|=\s*UMAR_ART\.red\s*;/;

  it('draws red as a shape only in Mark; the cover card, a still picture, keeps its rule', () => {
    const owners = sources.flatMap(file => {
      const lines = readFileSync(file, 'utf8').split('\n');
      return lines.flatMap((line, i) => (NOT_TEXT.test(line) ? [lines.slice(0, i + 1).reverse().find(above => /^(export )?function \w+/.test(above))?.match(/function (\w+)/)?.[1] ?? file] : []));
    });
    expect(owners.sort()).toEqual(['Mark', 'UmarCover']);
  });

  it('draws Mark straight on the scene root, above the pages, with no opacity of its own', () => {
    const text = readFileSync(SCENE, 'utf8');
    const stage = text.slice(text.indexOf('function Stage('), text.indexOf('\n}\n', text.indexOf('function Stage(')));
    const root = stage.slice(stage.indexOf('return (')).split('\n');
    const at = root.findIndex(line => line.includes('<Mark '));
    const opened = (line: string) => (/<(View|Animated\.View)[\s>]/.test(line) && !/\/>\s*$/.test(line) ? 1 : 0) - (/<\/(View|Animated\.View)>/.test(line) ? 1 : 0);
    const depth = root.slice(1, at).reduce((d, line) => d + opened(line), 0);
    expect(depth).toBe(1);
    const mark = text.slice(text.indexOf('function Mark('), text.indexOf('\n}\n', text.indexOf('function Mark(')));
    expect(mark).not.toMatch(/opacity/);
  });
});

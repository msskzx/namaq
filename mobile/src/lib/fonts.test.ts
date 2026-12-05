import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, it } from 'vitest';
import { fittedLine, UI_FONT_METRICS, UI_LINE } from './fonts';

function lineBox(file: string) {
  const font = readFileSync(path.resolve(__dirname, '../../assets/fonts', file));
  const tables = font.readUInt16BE(4);
  const table = (tag: string) => {
    for (let i = 0; i < tables; i++) {
      const at = 12 + i * 16;
      if (font.toString('latin1', at, at + 4) === tag) return font.readUInt32BE(at + 8);
    }
    throw new Error(`${file} has no ${tag} table`);
  };
  return { unitsPerEm: font.readUInt16BE(table('head') + 18), ascender: font.readInt16BE(table('hhea') + 4), descender: font.readInt16BE(table('hhea') + 6) };
}

describe('the interface font line', () => {
  it('reads its line box from the Amiri files the app ships', () => {
    expect(lineBox('Amiri-Regular.ttf')).toEqual(UI_FONT_METRICS);
    expect(lineBox('Amiri-Bold.ttf')).toEqual(UI_FONT_METRICS);
  });

  it('never sets a line shorter than the font\'s own box, so a hamza or haraka over the first line is not cut (owner, 2026-12-05: «أَبو بكر»)', () => {
    const size = 31;
    expect(fittedLine(size, 45)).toBeGreaterThanOrEqual(size * UI_LINE);
    expect(fittedLine(size, 60)).toBe(60);
  });
});

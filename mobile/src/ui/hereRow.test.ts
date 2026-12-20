import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { light } from '../lib/palette';
import { HERE_EDGE, hereRow } from './hereRow';

describe('the row where the reader is', () => {
  it('puts its edge and its tighter padding at the start, so it follows the reading direction', () => {
    const { style } = hereRow(light, true, { padding: 16, label: 'row' });
    expect(style.borderStartWidth).toBe(HERE_EDGE);
    expect(style.paddingStart).toBe(16 - HERE_EDGE);
    expect(style.paddingEnd).toBe(16);
  });

  it('leaves no physical left or right in the pieces that mark a start edge', () => {
    const physical = /\b(?:border|padding|margin)(?:Left|Right)\b|\b(?:left|right):/;
    for (const file of ['hereRow.ts', 'EdgeBar.tsx', 'ThreadList.tsx', 'CheckRow.tsx']) {
      expect(readFileSync(join(__dirname, file), 'utf8'), file).not.toMatch(physical);
    }
  });
});

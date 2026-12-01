import { Linter, type ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import quality from './quality.mjs';

const lint = (code: string) => new Linter({ configType: 'flat' }).verify(code, [{
  plugins: { quality: quality as unknown as ESLint.Plugin },
  languageOptions: { ecmaVersion: 2022, sourceType: 'module' },
  rules: { 'quality/band-colours': ['error', { objects: ['palette', 'dark', 'light'] }] },
}]).map(message => message.ruleId);

describe('band colours are read only where bands are drawn', () => {
  it('fails a screen that takes a band or mark colour from the palette itself', () => {
    expect(lint('const a = palette.bands.mark;')).toEqual(['quality/band-colours']);
    expect(lint('const a = shared.palette.marks.root;')).toEqual(['quality/band-colours']);
    expect(lint("const a = palette['bands'].word;")).toEqual(['quality/band-colours']);
    expect(lint('const { marks } = palette;')).toEqual(['quality/band-colours']);
    expect(lint('const a = (scheme === "dark" ? dark : light).marks;')).toEqual(['quality/band-colours']);
    expect(lint('const a = dark.marks;')).toEqual(['quality/band-colours']);
    expect(lint('const { bands } = usePalette();')).toEqual(['quality/band-colours']);
  });

  it('lets a screen read other palette colours and other things called marks', () => {
    expect(lint('const a = palette.ink; const b = group.marks; const c = markTone(palette, { kind: "root" });')).toEqual([]);
  });
});

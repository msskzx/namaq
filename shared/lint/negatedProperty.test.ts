import { Linter, type ESLint } from 'eslint';
import { expect, it } from 'vitest';
import quality from './quality.mjs';

const caught = (code: string) => new Linter({ configType: 'flat' }).verify(code, [{
  plugins: { quality: quality as unknown as ESLint.Plugin },
  languageOptions: { ecmaVersion: 2022, sourceType: 'module' },
  rules: { 'quality/no-negated-property-in-class': 'error' },
}]).map(message => message.ruleId);

it('catches the pattern that crashed every search on the iPhone, in a literal, a string and a template', () => {
  for (const code of [
    String.raw`const a = /([^ـ\P{L}]|\p{N})([\p{M}ـ]*)/gu;`,
    String.raw`const a = /[\]\P{L}]/u;`,
    String.raw`const a = new RegExp('[^ـ\\P{L}]', 'u');`,
    'const a = new RegExp(String.raw`[${b}\\P{L}]`, "u");',
    'const a = new RegExp(`[${b}\\\\P{L}]`, "u");',
  ]) expect(caught(code), code).toEqual(['quality/no-negated-property-in-class']);
});

it('lets through the patterns every engine reads the same', () => {
  for (const code of [
    String.raw`const a = /((?!ـ)\p{L}|\p{N})([\p{M}ـ]*)/gu;`,
    String.raw`const a = /[^\p{L}\p{N}]/gu;`,
    String.raw`const a = /\P{L}/u;`,
    String.raw`const a = /[ـ]\P{L}/u;`,
    String.raw`const a = /\[\P{L}/u;`,
  ]) expect(caught(code), code).toEqual([]);
});

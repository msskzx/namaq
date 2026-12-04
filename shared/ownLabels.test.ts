import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? files(join(dir, entry.name)) : /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []);
const code = [...files(join(ROOT, 'mobile/src')), ...files(join(ROOT, 'shared'))].map(path => ({ path: relative(ROOT, path), text: readFileSync(path, 'utf8') }));

// see docs/release-plan.md
const NAME_NOT_SENTENCE = 40;
const SPEAKER_LABEL = new RegExp(`(?:[\`'">]|^\\s*)قالت? [^\`'"«<\\n]{1,${NAME_NOT_SENTENCE}}:`, 'mu');
const AWAITING = ['mobile/src/components/DarkSea.tsx', 'mobile/src/components/HomeFeed.tsx', 'mobile/src/components/OrderSurah.tsx'];

describe("no words of ours over a book's words (owner, 2026-12-03 and 2026-12-04)", () => {
  it('makes a quote\'s speaker line only from the speaker the source names: nothing but shared/tarajim.ts casts to `Sayer`', () => {
    const casts = code.filter(file => file.path !== 'shared/tarajim.ts' && /\bas\s+Sayer\b|<Sayer>/.test(file.text)).map(file => file.path);
    expect(casts).toEqual([]);
  });

  it('gives a speaker prop no value forced past its type, and builds no speaker from a made-up fact', () => {
    const forced = code.filter(file => /\bby[=:][^\n]*\bas\s+(?:any|never|unknown)\b/.test(file.text)).map(file => file.path);
    const madeUp = code.filter(file => file.path !== 'shared/tarajim.ts' && /\b(?:saidBy|speakers|sayerAt)\(\s*\{/.test(file.text)).map(file => file.path);
    expect([...forced, ...madeUp]).toEqual([]);
  });

  it('writes no «قال فلان:» of its own anywhere in the app, in a prop or in plain text', () => {
    const labels = code.filter(file => file.path.startsWith('mobile/src/') && !AWAITING.includes(file.path) && SPEAKER_LABEL.test(file.text)).map(file => file.path);
    expect(labels).toEqual([]);
  });

  it('lets a label wait for the owner only where it waited on 2026-12-04, and the list only shrinks', () => {
    const waiting = code.filter(file => /\bawaitingOwner\b/.test(file.text)).map(file => file.path).filter(path => path !== 'shared/tarajim.ts').sort();
    expect(waiting).toEqual([...AWAITING].sort());
  });
});

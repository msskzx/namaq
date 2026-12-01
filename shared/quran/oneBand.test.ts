import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');
const MODULE = ['mobile/src/components/quran/text/', 'mobile/src/ui/WordBand.tsx'];
const SHARED_RUNS = /from '[^']*quranText\/bands'|from '@\/ui\/WordBand'/;
const BAND = /\bbands\.\w+|\bmarks\.\w+|\bmarkTone\(|\bwordBand\(|\btones?\[|\b(?:band|deepBand)\b/;
const PAINT = /(?:backgroundColor\s*:|fillStyle\s*=)\s*([^,;}\n]+)/g;
const WRAPPER = /(?:const|function)\s+[A-Z]\w*\s*=?\s*\([^)]*\)[^{]*?=>\s*\n?\s*<>\s*\{[^\n]*<AyahWords\b/g;
const BOX = /<(View|Pressable)\b[^>]*>((?:(?!<\/(?:View|Pressable)>)[\s\S])*?)<\/\1>/g;
const UNJOINED = /<AyahWords\b(?![^>]*\bjoin=)[^>]*\b(?:mark|lit)=/;

function walk(dir: string): string[] {
  if (!existsSync(join(ROOT, dir))) return [];
  return readdirSync(join(ROOT, dir)).flatMap(name => {
    const path = `${dir}/${name}`;
    if (statSync(join(ROOT, path)).isDirectory()) return walk(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const handedToModule = (text: string, at: number) => /\blook\s*(?:=\s*\{|:|=\s*\()[^;]*$/.test(text.slice(Math.max(0, at - 120), at));

export const ownBands = (path: string, text: string) => {
  if (MODULE.some(place => path.startsWith(place)) || SHARED_RUNS.test(text)) return [];
  return [...text.matchAll(PAINT)].filter(paint => BAND.test(paint[1]) && !handedToModule(text, paint.index)).map(paint => `${path}: ${paint[0].trim()}`);
};

export const hiddenWords = (path: string, text: string) => MODULE.some(place => path.startsWith(place)) ? [] :
  [...text.matchAll(WRAPPER), ...[...text.matchAll(BOX)].filter(box => UNJOINED.test(box[2]))].map(found => `${path}: ${found[0].replace(/\s+/g, ' ').slice(0, 80)}`);

describe('one band behind marked words', () => {
  const files = ['mobile/src', 'shared/video'].flatMap(walk);

  it('every band is laid by the shared runs or handed to the Quran module', () => {
    expect(files.flatMap(path => ownBands(path, readFileSync(join(ROOT, path), 'utf8')))).toEqual([]);
  });

  it('marked words reach AyahFlow as its own children, or carry their join', () => {
    expect(files.flatMap(path => hiddenWords(path, readFileSync(join(ROOT, path), 'utf8')))).toEqual([]);
  });

  it('words hidden in a wrapper or boxed one by one without their join fail', () => {
    expect(hiddenWords('a.tsx', 'const Words = ({ line }: Props) =>\n  <>{line.map(i => <AyahWords key={i} mark={m}>{w}</AyahWords>)}</>;')).not.toEqual([]);
    expect(hiddenWords('a.tsx', '<View key={i}>\n  <Text>{i >= shown ? <AyahWords look={UNSEEN}>{word}</AyahWords> : <AyahWords lit={lit} mark={m}>{word}</AyahWords>}</Text></View>')).not.toEqual([]);
  });

  it('a word drawn on its own band, outside the shared runs, fails', () => {
    expect(ownBands('mobile/src/components/New.tsx', '<View style={{ backgroundColor: palette.bands.mark }}><Text>{word}</Text></View>')).not.toEqual([]);
    expect(ownBands('shared/video/new.ts', 'ctx.fillStyle = word.band; ctx.fillRect(x, y, w, h);')).not.toEqual([]);
  });
});

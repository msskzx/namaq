import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import fixes from './madinaSpelling.json';
import type { MushafPage } from '../../shared/quran/readerPage';

const SIGNS = /[ۖ-ۜ۞۩]/g;
const display: Record<string, string> = fixes;
const spaced = Object.keys(display).filter(word => /\s/.test(word)).map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
const tokens = new RegExp(`(${[...spaced, '\\s+'].join('|')})`);
const marks: Record<string, string> = { 'ًۭ': 'ٗ', 'ٌۭ': 'ٞ', 'ٍۢ': 'ٖ', 'ْ': 'ۡ', '۟': 'ْ', 'ی': 'ي', 'ک': 'ك', 'ࣰ': 'ٗ', 'ࣱ': 'ٞ', 'ࣲ': 'ٖ', 'ۤ': 'ٓ' };

export function spellingFor(pages: MushafPage[]) {
  return spellingForWords(pages.flatMap(page => page.items.flatMap(item => 'line' in item ? item.line.filter((token): token is string => typeof token === 'string') : [])));
}

export function spellingForWords(words: string[]) {
  const pageWords = new Set(words.flatMap(word => [word.normalize('NFC'), word.replace(SIGNS, '').normalize('NFC')]));
  const printed = (word: string) => pageWords.has(word.normalize('NFC')) || pageWords.has(word.replace(SIGNS, '').normalize('NFC'));
  return (text: string) => text.split(tokens).map(word =>
    printed(word) ? word : display[word] ?? word.replace(/ًۭ|ٌۭ|ٍۢ|[ْ۟یکࣰࣱࣲۤ]/g, mark => marks[mark]).replace(SIGNS, '')).join('');
}

let spell: ReturnType<typeof spellingFor> | undefined;
export function madinaSpelling(text: string) {
  spell ??= spellingFor(Array.from({ length: 604 }, (_, i) => JSON.parse(readFileSync(join(__dirname, '../../shared/data/quran/mushaf', `${i + 1}.json`), 'utf8')) as MushafPage));
  return spell(text);
}

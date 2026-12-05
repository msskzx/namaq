// see docs/quiz-ayah-branches.md
import type { Branch } from '../quran/branches';
import { normalizeWord, seated } from '../quran/normalize';
import { shuffle, type Random } from './random';

const DAGGER = 'ٰ';
const HAMZA = /[ءئؤٕٔ]/;
const SEATS = 'ويى';
const SMALL: Record<string, string> = { 'ۥ': 'و?', 'ۦ': 'ي?', 'ۧ': 'ي?', 'ۨ': 'ن?' };

const letters = (text: string) => normalizeWord(text.replace(/آ/g, 'ءا').replace(/[ئؤ]/g, 'ء')).replace(/[^ء-ي]/g, '');

function pattern(word: string): string {
  const pieces: string[] = [];
  let previous = '';
  for (const char of seated(word).replace(/آ/g, 'ءا')) {
    if (char === DAGGER) {
      if (SEATS.includes(previous)) pieces[pieces.length - 1] += '?';
      pieces.push('ا?');
    } else if (HAMZA.test(char)) {
      pieces.push(char === 'ئ' ? '[ءاي]?' : char === 'ؤ' ? '[ءاو]?' : '[ءا]?');
    } else if (SMALL[char]) {
      pieces.push(SMALL[char]);
    } else {
      const letter = letters(char);
      if (letter) pieces.push(letter);
    }
    previous = char;
  }
  return pieces.join('');
}

export const spelled = (word: string) => letters(word.replace(new RegExp(`[${SEATS}]?${DAGGER}`, 'g'), 'ا'));

export function matchedWords(given: string, words: string[]): number {
  const typed = letters(given.replace(/\s+/g, ''));
  if (!typed) return 0;
  let prefix = '';
  for (let i = 0; i < words.length; i++) {
    prefix += pattern(words[i]);
    if (new RegExp(`^${prefix}$`).test(typed)) return i + 1;
  }
  return 0;
}

export const LEAF_WORDS = 2;

export function rightWords(given: string, words: string[]): number {
  const typed = given.trim().split(/\s+/).filter(Boolean);
  for (let count = typed.length; count > 0; count--) {
    if (matchedWords(typed.slice(0, count).join(' '), words)) return count;
  }
  return 0;
}

export function typedMarks(given: string, words: string[]): boolean[] {
  const tokens = given.trim().split(/\s+/).filter(Boolean);
  const units: number[][] = [];
  tokens.forEach((token, at) => {
    const last = units[units.length - 1];
    if (last && last.length === 1 && /^[وف]$/.test(letters(tokens[last[0]]))) last.push(at);
    else units.push([at]);
  });
  const typed = units.map(unit => unit.map(at => tokens[at]).join(''));
  const target = spoken(words);
  const same = (i: number, j: number) => matchedWords(typed[i], [target[j]]) === 1;
  const table = Array.from({ length: typed.length + 1 }, () => new Array<number>(target.length + 1).fill(0));
  for (let i = typed.length - 1; i >= 0; i--) for (let j = target.length - 1; j >= 0; j--)
    table[i][j] = same(i, j) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
  const marks = tokens.map(() => false);
  let first: [number, number] | null = null;
  for (let i = 0, j = 0; i < typed.length && j < target.length;) {
    if (same(i, j) && table[i][j] === table[i + 1][j + 1] + 1) { first ??= [i, j]; units[i].forEach(at => { marks[at] = true; }); i++; j++; }
    else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return first && Math.abs(first[0] - first[1]) <= 1 ? marks : tokens.map(() => false);
}

export const spoken = (words: string[]) => words.filter(word => letters(word) !== '');

export function leadingSigns(words: string[]): string[] {
  const first = words.findIndex(word => letters(word) !== '');
  return words.slice(0, first < 0 ? words.length : first);
}

export function withoutRepeat(given: string, words: string[], before: string[]): string {
  const typed = given.trim().split(/\s+/).filter(Boolean);
  const last = before.slice(-1);
  const answer = typed.join(' ');
  const count = last.length ? typed.findIndex((_, at) => at > 0 && matchedWords(typed.slice(0, at).join(' '), last) === 1) : -1;
  if (count < 1) return answer;
  const rest = typed.slice(count).join(' ');
  return rightWords(rest, words) > rightWords(answer, words) ? rest : answer;
}

export function wordsBefore(tree: Branch): Map<Branch, string[]> {
  const before = new Map<Branch, string[]>();
  const visit = (node: Branch, path: string[]) => node.children.forEach(child => {
    before.set(child, path);
    visit(child, [...path, ...spoken(child.words)]);
  });
  visit(tree, spoken(tree.words));
  return before;
}

const nodeCorrect = (given: string, node: Branch) => {
  const words = spoken(node.words);
  return node.children.length === 0 ? matchedWords(given, words) >= Math.min(LEAF_WORDS, words.length) : matchedWords(given, words) === words.length;
};

export const branchNodes = (tree: Branch): Branch[] => tree.children.flatMap((child) => [child, ...branchNodes(child)]);

export function askedNodes(tree: Branch, count: number, random: Random): number[] {
  const leaves = branchNodes(tree).flatMap((node, index) => node.children.length === 0 ? [index] : []);
  return shuffle(leaves, random).slice(0, count).sort((a, b) => a - b);
}

export const givenAnswer = (node: Branch) => node.words.join(' ');

export function gradeTreeAnswers(tree: Branch, given: string[]): boolean[] {
  const before = wordsBefore(tree);
  return branchNodes(tree).map((node, index) => nodeCorrect(withoutRepeat(given[index] ?? '', spoken(node.words), before.get(node) ?? []), node));
}

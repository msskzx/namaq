import { num } from '../quran/arabicNumber';
import type { Branch } from '../quran/branches';
import { branchNodes, gradeTreeAnswers, LEAF_WORDS, rightWords, spoken, typedMarks, withoutRepeat, wordsBefore } from './branchAnswers';
import { isAsked, type ScoredQuestion } from './score';

export type Correction = { index: number; number: number; node: Branch; typed: string; correct: boolean; right: number; marks: boolean[]; needed: number };

export function gradedTree(question: ScoredQuestion, typed: string[]): Correction[] {
  const tree = question.tree!;
  const nodes = branchNodes(tree);
  const before = wordsBefore(tree);
  const correct = gradeTreeAnswers(tree, typed);
  return nodes.flatMap((_, index) => isAsked(question, index) ? [index] : []).map((index, at) => {
    const node = nodes[index];
    const words = spoken(node.words);
    const text = withoutRepeat(typed[index] ?? '', words, before.get(node) ?? []);
    return { index, number: at + 1, node, typed: text, correct: correct[index], right: rightWords(text, words), marks: typedMarks(text, words), needed: node.children.length === 0 ? Math.min(LEAF_WORDS, words.length) : words.length };
  });
}

export const untouched = (rows: Correction[]) => rows.every(row => !row.typed);

export const slotOf = (rows: Correction[], key: string) =>
  rows.find(row => row.node.children.length === 0 && row.node.ayat.includes(key));

export function correctionOf(rows: Correction[], key: string, drawn: readonly (readonly string[])[]) {
  const row = slotOf(rows, key);
  const last = row && drawn.findLast(passage => passage.some(at => row.node.ayat.includes(at)));
  return last?.[0] === key ? row : undefined;
}

const ORDINALS = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
const ordinal = (n: number, ar: boolean) => ar ? (ORDINALS[n - 1] ?? num(n)) : String(n);

export function verdict(row: Correction, ar: boolean) {
  if (row.correct) return ar ? 'صحيح' : 'Correct';
  if (!row.typed) return ar ? 'بدون إجابة' : 'No answer';
  if (row.right < row.typed.split(/\s+/).length) return ar ? `خطأ في الكلمة ${ordinal(row.right + 1, ar)}` : `Wrong at word ${row.right + 1}`;
  return row.needed === 1 || row.node.children.length > 0
    ? (ar ? 'ناقص: اكتب كل كلماتها' : 'Incomplete: type all its words')
    : (ar ? `ناقص: اكتب كلماته الـ${num(row.needed)} الأولى` : `Incomplete: type its first ${row.needed} words`);
}

export function neededCut(words: string[], needed: number) {
  let seen = 0;
  return words.findIndex(word => spoken([word]).length > 0 && ++seen === needed) + 1;
}


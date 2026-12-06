import { expect, it } from 'vitest';
import { correctionOf, gradedTree } from './feedback';

const tree = { words: ['قال'], ayat: [], children: [
  { words: ['ربنا'], ayat: ['1:1'], children: [] },
  { words: ['يا', 'قوم'], ayat: ['2:1', '3:1'], children: [] },
  { words: ['موسى'], ayat: ['4:1'], children: [] },
] };

const alone = ['1:1', '2:1', '3:1', '4:1'].map(key => [key]);

it('puts each checked answer once, under the last drawn ayah of its branch, and none on a given row', () => {
  const rows = gradedTree({ tree, asked: [0, 1] }, ['ربنا', 'كلام', 'موسى']);
  expect(correctionOf(rows, '1:1', alone)).toMatchObject({ number: 1, correct: true });
  expect(correctionOf(rows, '2:1', alone)).toBeUndefined();
  expect(correctionOf(rows, '3:1', alone)).toMatchObject({ number: 2, correct: false });
  expect(correctionOf(rows, '4:1', alone)).toBeUndefined();
});

it('keeps the correction when the branch\'s last ayah is drawn inside the passage of an earlier one', () => {
  const rows = gradedTree({ tree, asked: [0, 1] }, ['ربنا', 'كلام', 'موسى']);
  const drawn = [['1:1'], ['2:1', '3:1'], ['4:1']];
  expect(correctionOf(rows, '2:1', drawn)).toMatchObject({ number: 2, correct: false });
});

it('keeps a sibling\'s answer typed in the wrong ayah wrong, on the ayah where it was typed', () => {
  const rows = gradedTree({ tree, asked: [0, 1] }, ['يا قوم', 'ربنا', 'موسى']);
  expect(correctionOf(rows, '1:1', alone)).toMatchObject({ correct: false, typed: 'يا قوم' });
  expect(correctionOf(rows, '3:1', alone)).toMatchObject({ correct: false, typed: 'ربنا' });
});

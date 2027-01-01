import { expect, it } from 'vitest';
import { seededRandom } from './feedQuiz';
import { HELD } from './held';
import { CHOICE_KINDS, KINDS_WITH_HELD } from './kinds';
import { printOf } from './reviewed';

const READ = ['HADITH_NARRATOR', 'HADITH_COMPLETE', 'ADHKAR_COMPLETE', 'SURAH_AIM', 'TERM', 'LEXICON_OPPOSITE', 'LEXICON_THING', 'LEXICON_SAME', 'LEXICON_NO_SINGULAR', 'LEXICON_VOWEL', 'LEXICON_PLURAL', 'LEXICON_MEANING', 'LEXICON_DEFINITION', 'IRAB', 'MEANING', 'TAFSIR', 'QIRAAT', 'QIRAAT_WHO'];
const EVERYWHERE = { range: null, filters: {} };
const kinds = CHOICE_KINDS.filter(kind => READ.includes(kind.id));

it('asks the questions exactly as they were read, with the same choices; read a changed one again before updating the file with -u', async () => {
  const lines = kinds.flatMap(kind => kind.questions(EVERYWHERE, 'medium', seededRandom(1)).map(question => `${question.key}\t${printOf(question)}`));
  await expect(`${lines.sort().join('\n')}\n`).toMatchFileSnapshot('../../docs/quality/quiz-questions-read.tsv');
});

const PARTS = { everything: EVERYWHERE, 'juz 30': { range: { from: 30, to: 30 }, filters: {} }, 'surah 36': { range: null, filters: { surahs: '36' } }, 'surah 6': { range: null, filters: { surahs: '6' } }, 'surah 112': { range: null, filters: { surahs: '112' } } };

it.each(Object.entries(PARTS))('never asks a held question, and counts only what it asks: %s', (_part, scope) => {
  for (const kind of CHOICE_KINDS.filter(each => HELD[each.id])) {
    const asked = kind.questions(scope, 'medium', seededRandom(1)).map(question => question.key);
    expect(asked.length, kind.id).toBe(kind.count(scope));
    for (const key of Object.keys(HELD[kind.id])) expect(asked).not.toContain(key);
    expect(kind.questions(scope, 'medium', seededRandom(2), 5)).toHaveLength(Math.min(5, asked.length));
  }
});

it('holds only questions that exist, so a key that moved with the data fails here', () => {
  for (const [id, held] of Object.entries(HELD)) {
    const all = new Set(KINDS_WITH_HELD.find(kind => kind.id === id)!.questions(EVERYWHERE, 'medium', seededRandom(1)).map(question => question.key));
    expect(Object.keys(held).filter(key => !all.has(key)), id).toEqual([]);
  }
});

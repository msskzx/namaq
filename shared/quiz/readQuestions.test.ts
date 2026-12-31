import { expect, it } from 'vitest';
import { seededRandom } from './feedQuiz';
import { HELD } from './held';
import { CHOICE_KINDS } from './kinds';
import { printOf } from './reviewed';

const READ = ['HADITH_NARRATOR', 'HADITH_COMPLETE', 'ADHKAR_COMPLETE', 'SURAH_AIM', 'TERM', 'LEXICON_OPPOSITE', 'LEXICON_THING', 'LEXICON_SAME', 'LEXICON_NO_SINGULAR', 'LEXICON_VOWEL', 'LEXICON_PLURAL'];
const EVERYWHERE = { range: null, filters: {} };
const kinds = CHOICE_KINDS.filter(kind => READ.includes(kind.id));

it('asks the questions exactly as they were read, with the same choices; read a changed one again before updating the file with -u', async () => {
  const lines = kinds.flatMap(kind => kind.questions(EVERYWHERE, 'medium', seededRandom(1)).map(question => `${question.key}\t${printOf(question)}`));
  await expect(`${lines.sort().join('\n')}\n`).toMatchFileSnapshot('../../docs/quality/quiz-questions-read.tsv');
});

it('never asks a held question, and counts only what it asks', () => {
  for (const kind of kinds) {
    const asked = kind.questions(EVERYWHERE, 'medium', seededRandom(1));
    expect(asked.length, kind.id).toBe(kind.count(EVERYWHERE));
    for (const key of Object.keys(HELD[kind.id] ?? {})) expect(asked.map(question => question.key)).not.toContain(key);
    expect(kind.questions(EVERYWHERE, 'medium', seededRandom(2), 5)).toHaveLength(5);
  }
});
